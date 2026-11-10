"use server";

import { fmt } from "@/i18n/config";
import { obterDicionario } from "@/i18n/servidor";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ehExercicio, ehUuid, limparExercicio, problemasDaAtividade, type Exercicio } from "@/lib/atividades/modelo";
import { textoDoDocumento } from "@/lib/documento";
import { ehTipoGeravel, QUANTIDADES, type TipoGeravel } from "@/lib/pratica/converter";
import { gerarExercicios, iaConfigurada, type ResultadoGeracao } from "@/lib/pratica/gerar";
import { exigirPapel } from "@/lib/perfil";
import { documentoDoResumo, tituloResumo, type Resumo } from "@/lib/resumos";
import { criarClienteServidor } from "@/lib/supabase/servidor";

const tx = async () => (await obterDicionario()).erros;

/** Gerações por aluno a cada 24 horas. */
const LIMITE_DIARIO = 20;
const MINIMO_DE_TEXTO = 80;

export async function gerarPratica(entrada: { resumoId: string; tipos: string[]; quantidade: number }): Promise<ResultadoGeracao> {
  const perfil = await exigirPapel("aluno");
  if (!iaConfigurada()) return { ok: false, erro: (await tx()).iaDesligada };

  const tipos = [...new Set(entrada.tipos)].filter(ehTipoGeravel) as TipoGeravel[];
  if (tipos.length === 0) return { ok: false, erro: (await tx()).tipoExercicio };
  const quantidade = (QUANTIDADES as readonly number[]).includes(entrada.quantidade) ? entrada.quantidade : 5;
  if (!ehUuid(entrada.resumoId)) return { ok: false, erro: (await tx()).resumoNaoEncontrado };

  const supabase = await criarClienteServidor();
  const { data: resumo } = await supabase
    .from("resumo")
    .select("titulo, texto, conteudo, mapa")
    .eq("id", entrada.resumoId)
    .maybeSingle();
  if (!resumo) return { ok: false, erro: (await tx()).resumoNaoEncontrado };

  const texto = textoDoDocumento(documentoDoResumo(resumo as unknown as Resumo)).trim();
  if (texto.length < MINIMO_DE_TEXTO) {
    return { ok: false, erro: (await tx()).resumoCurto };
  }

  const desde = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await supabase.from("geracao_ia").select("id", { count: "exact", head: true }).gte("criada_em", desde);
  if ((count ?? 0) >= LIMITE_DIARIO) {
    return { ok: false, erro: fmt((await tx()).limiteGerar, { n: LIMITE_DIARIO }) };
  }
  const { error } = await supabase.from("geracao_ia").insert({ aluno_id: perfil.id });
  if (error) return { ok: false, erro: (await tx()).naoGerou };

  return gerarExercicios({
    tituloResumo: tituloResumo(resumo as unknown as Resumo),
    textoResumo: texto,
    tipos,
    quantidade,
  });
}

export type ResultadoSalvarPratica = { erro: string; problemas?: string[] };

export async function salvarPratica(entrada: {
  id?: string;
  resumoId?: string | null;
  titulo: string;
  exercicios: unknown[];
}): Promise<ResultadoSalvarPratica> {
  await exigirPapel("aluno");
  const titulo = String(entrada.titulo ?? "").trim().slice(0, 200);
  if (!Array.isArray(entrada.exercicios) || entrada.exercicios.length > 20 || !entrada.exercicios.every(ehExercicio)) {
    return { erro: (await tx()).naoLeuExercicios };
  }
  const exercicios = (entrada.exercicios as Exercicio[]).map(limparExercicio);
  if (exercicios.some((e) => e.tipo === "producao" || e.tipo === "kahoot")) return { erro: (await tx()).tipoNaoPermitido };
  const problemas = problemasDaAtividade(titulo, exercicios);
  if (problemas.length > 0) return { erro: (await tx()).faltaAjustar, problemas };

  const supabase = await criarClienteServidor();
  let id = entrada.id;
  if (id) {
    if (!ehUuid(id)) return { erro: (await tx()).praticaNaoEncontrada };
    const { error, count } = await supabase
      .from("pratica")
      .update({ titulo, exercicios }, { count: "exact" })
      .eq("id", id);
    if (error || !count) return { erro: (await tx()).naoSalvou };
  } else {
    const resumoId = entrada.resumoId && ehUuid(entrada.resumoId) ? entrada.resumoId : null;
    const { data, error } = await supabase
      .from("pratica")
      .insert({ titulo, exercicios, resumo_id: resumoId })
      .select("id")
      .single();
    if (error || !data) return { erro: (await tx()).naoSalvou };
    id = data.id as string;
  }

  revalidatePath("/aluno/praticas");
  redirect(`/aluno/praticas/${id}`);
}

export async function apagarPratica(formData: FormData) {
  await exigirPapel("aluno");
  const supabase = await criarClienteServidor();
  await supabase.from("pratica").delete().eq("id", String(formData.get("id") ?? ""));
  revalidatePath("/aluno/praticas");
  redirect("/aluno/praticas");
}
