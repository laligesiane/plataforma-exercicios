"use server";

import { fmt } from "@/i18n/config";
import { obterDicionario } from "@/i18n/servidor";
import { textosDoObjeto } from "@/lib/palavroes";
import { avisoPalavrao } from "@/lib/palavroes/servidor";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { EstadoFormulario } from "@/components/ui/Mensagem";
import { mensagemDeLimite } from "@/lib/limites";
import { ordemCores, validarMapa, type Cor } from "@/lib/mapas";
import { exigirPapel } from "@/lib/perfil";
import { validarDocumento } from "@/lib/documento";
import { mapaDoDocumento } from "@/lib/documento/mapa";
import { camposResumo, documentoDoResumo, lerConteudo, type Resumo, lerCorResumo } from "@/lib/resumos";
import { marcarEvento } from "@/lib/analytics/servidor";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import { duracaoEmMeses, lerData } from "@/lib/cursos";
import { materiaPessoal } from "@/lib/resumos-pessoais";

const tx = async () => (await obterDicionario()).erros;

export async function criarMateria(_estado: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  await exigirPapel("aluno");
  const nome = String(formData.get("nome") ?? "").trim().slice(0, 80);
  const cor = String(formData.get("cor") ?? "menta");
  const cursoId = String(formData.get("curso_id") ?? "") || null;
  if (!nome) return { erro: (await tx()).nomeMateria };
  const palavrao = await avisoPalavrao(nome);
  if (palavrao) return { erro: palavrao };

  const supabase = await criarClienteServidor();
  const { data, error } = await supabase
    .from("materia")
    .insert({ nome, cor: ordemCores.includes(cor as Cor) ? cor : "menta", curso_id: cursoId })
    .select("id")
    .single();
  if (error) return { erro: mensagemDeLimite(error.message) ?? "Não foi possível criar a matéria." };

  revalidatePath("/aluno");
  revalidatePath("/aluno/cursos", "layout");
  redirect(`/aluno/materias/${data.id}`);
}

/** Lê nome, início, duração e etapa do formulário de curso. */
function lerCurso(formData: FormData) {
  const nome = String(formData.get("nome") ?? "").trim().slice(0, 80);
  const inicioTexto = String(formData.get("inicio") ?? "");
  const inicio = lerData(inicioTexto) ? inicioTexto : null;
  const duracao_meses = duracaoEmMeses(formData.get("duracao"), formData.get("unidade"));
  const etapa = String(formData.get("etapa") ?? "").trim().slice(0, 60) || null;
  const temDuracao = String(formData.get("duracao") ?? "").trim() !== "";
  return { nome, inicio, duracao_meses, etapa, duracaoInvalida: temDuracao && duracao_meses == null };
}

export async function criarCurso(_estado: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  await exigirPapel("aluno");
  const { duracaoInvalida, ...curso } = lerCurso(formData);
  if (!curso.nome) return { erro: (await tx()).nomeCurso };
  const palavrao = await avisoPalavrao(curso.nome, curso.etapa);
  if (palavrao) return { erro: palavrao };
  if (duracaoInvalida) return { erro: (await tx()).duracaoCurso };

  const supabase = await criarClienteServidor();
  const { error } = await supabase.from("curso").insert(curso);
  if (error) return { erro: (await tx()).naoCriouCurso };

  revalidatePath("/aluno/cursos", "layout");
  return { sucesso: fmt((await tx()).cursoCriado, { nome: curso.nome }) };
}

export async function editarCurso(_estado: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  await exigirPapel("aluno");
  const id = String(formData.get("id") ?? "");
  const { duracaoInvalida, ...curso } = lerCurso(formData);
  if (!curso.nome) return { erro: (await tx()).nomeCurso };
  const palavrao = await avisoPalavrao(curso.nome, curso.etapa);
  if (palavrao) return { erro: palavrao };
  if (duracaoInvalida) return { erro: (await tx()).duracaoCurso };

  const supabase = await criarClienteServidor();
  const { error } = await supabase.from("curso").update(curso).eq("id", id);
  if (error) return { erro: (await tx()).naoSalvouCurso };

  revalidatePath("/aluno/cursos", "layout");
  return { sucesso: (await tx()).cursoSalvo };
}

/** A função do banco ainda não existe (SQL 0043 não rodou): apagar direto pelas tabelas. */
function semFuncao(error: { code?: string } | null) {
  return error?.code === "PGRST202" || error?.code === "42883";
}

/** Apaga o curso, as matérias dele e os resumos dessas matérias. Se der errado, volta com aviso. */
export async function apagarCurso(formData: FormData) {
  await exigirPapel("aluno");
  const supabase = await criarClienteServidor();
  const id = String(formData.get("id") ?? "");
  const { error } = await supabase.rpc("apagar_curso", { alvo: id });
  let falha: unknown = error;
  if (semFuncao(error)) {
    // As matérias vão primeiro; os resumos delas saem junto (cascade da 0017).
    const { error: erroMaterias } = await supabase.from("materia").delete().eq("curso_id", id);
    const { data: apagado, error: erroCurso } = erroMaterias
      ? { data: null, error: erroMaterias }
      : await supabase.from("curso").delete().eq("id", id).select("id");
    falha = erroCurso ?? (apagado?.length ? null : "curso_nao_apagado");
  }
  if (falha) {
    console.error("apagarCurso", id, falha);
    redirect(`/aluno/cursos/${id}?erro=excluir`);
  }
  revalidatePath("/aluno");
  revalidatePath("/aluno/cursos", "layout");
  redirect("/aluno/cursos");
}

/** Coloca a matéria num curso (ou tira, com curso vazio). */
export async function moverMateria(materiaId: string, cursoId: string | null): Promise<{ erro: string } | void> {
  await exigirPapel("aluno");
  const supabase = await criarClienteServidor();
  const { error } = await supabase.from("materia").update({ curso_id: cursoId || null }).eq("id", materiaId);
  if (error) return { erro: (await tx()).naoMudouCurso };
  revalidatePath("/aluno/cursos", "layout");
  revalidatePath(`/aluno/materias/${materiaId}`);
  revalidatePath("/aluno");
}

/** Apaga a matéria e os resumos dela. Se der errado, volta para a matéria com aviso. */
export async function apagarMateria(formData: FormData) {
  await exigirPapel("aluno");
  const supabase = await criarClienteServidor();
  const id = String(formData.get("id") ?? "");
  const { data } = await supabase.from("materia").select("curso_id").eq("id", id).maybeSingle();
  const { error } = await supabase.rpc("apagar_materia", { alvo: id });
  let falha: unknown = error;
  if (semFuncao(error)) {
    const { data: apagada, error: erroMateria } = await supabase.from("materia").delete().eq("id", id).select("id");
    falha = erroMateria ?? (apagada?.length ? null : "materia_nao_apagada");
  }
  if (falha) {
    console.error("apagarMateria", id, falha);
    redirect(`/aluno/materias/${id}?erro=excluir#excluir`);
  }
  revalidatePath("/aluno");
  revalidatePath("/aluno/cursos", "layout");
  revalidatePath(`/aluno/materias/${id}`);
  redirect(`/aluno/cursos/${data?.curso_id ?? "sem-curso"}`);
}

/** Cria (sem id) ou atualiza (com id) um resumo pessoal do aluno. */
export async function salvarResumoAluno(_estado: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  await exigirPapel("aluno");

  const id = String(formData.get("id") ?? "");
  let materiaId = String(formData.get("materia_id") ?? "");
  const titulo = String(formData.get("titulo") ?? "").trim().slice(0, 200);
  const { conteudo, texto } = lerConteudo(formData.get("conteudo"));
  let mapa;
  try {
    mapa = validarMapa(JSON.parse(String(formData.get("mapa") ?? "null")));
  } catch {
    mapa = null;
  }
  if (!mapa) return { erro: (await tx()).naoLeuMapa };
  if (!titulo && !texto && !mapa.centro && mapa.ramos.length === 0) {
    return { erro: (await tx()).resumoVazio };
  }
  const palavrao = await avisoPalavrao(titulo, texto, textosDoObjeto(mapa));
  if (palavrao) return { erro: palavrao };

  const supabase = await criarClienteServidor();
  // Resumo novo sem matéria escolhida: vai para "Meus resumos", criada agora se for o primeiro.
  const solto = !id && !materiaId;
  if (solto) {
    materiaId = (await materiaPessoal(supabase, (await obterDicionario()).resumo.materiaPessoal)) ?? "";
    if (!materiaId) return { erro: (await tx()).naoSalvouResumo };
    revalidatePath("/aluno/cursos", "layout");
  }
  const valores = { titulo, texto, conteudo, mapa, cor: lerCorResumo(formData.get("cor")) };
  const { data: salvo, error } = id
    ? await supabase
        .from("resumo")
        .update({ ...valores, atualizado_em: new Date().toISOString() })
        .eq("id", id)
        .select("id")
        .maybeSingle()
    : await supabase.from("resumo").insert({ materia_id: materiaId, ...valores }).select("id").single();
  if (error) return { erro: (await tx()).naoSalvouResumo };
  if (!id) await marcarEvento("resumo_criado", { papel: "aluno" });

  revalidatePath(`/aluno/materias/${materiaId}`);
  // Quem escreveu sem escolher matéria vai direto para o resumo, para já estudar e jogar.
  redirect(solto && salvo ? `/aluno/resumos/${salvo.id}` : `/aluno/materias/${materiaId}`);
}

export async function apagarResumoAluno(formData: FormData) {
  await exigirPapel("aluno");
  const materiaId = String(formData.get("materia_id") ?? "");
  const supabase = await criarClienteServidor();
  await supabase.from("resumo").delete().eq("id", String(formData.get("id") ?? ""));
  revalidatePath(`/aluno/materias/${materiaId}`);
  redirect(`/aluno/materias/${materiaId}`);
}

/** Gera o mapa mental a partir do texto do resumo, sem abrir o editor. Troca o mapa que já existir. */
export async function gerarMapaDoResumo(id: string): Promise<{ erro: string } | void> {
  await exigirPapel("aluno");
  const supabase = await criarClienteServidor();
  const { data } = await supabase.from("resumo").select(`${camposResumo}, materia_id`).eq("id", id).maybeSingle();
  if (!data?.materia_id) return { erro: (await tx()).naoEncontramosResumo };

  const resumo = data as unknown as Resumo;
  const doc = validarDocumento(documentoDoResumo(resumo));
  const mapa = doc ? mapaDoDocumento(doc, resumo.titulo) : null;
  if (!mapa || mapa.ramos.length === 0) return { erro: (await tx()).mapaSemEstrutura };

  const { error } = await supabase.from("resumo").update({ mapa, atualizado_em: new Date().toISOString() }).eq("id", id);
  if (error) return { erro: (await tx()).naoSalvouMapa };
  revalidatePath(`/aluno/resumos/${id}`);
}
