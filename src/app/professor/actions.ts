"use server";

import { fmt } from "@/i18n/config";
import { obterDicionario } from "@/i18n/servidor";
import { avisoPalavrao } from "@/lib/palavroes/servidor";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { EstadoFormulario } from "@/components/ui/Mensagem";
import { ehIdioma } from "@/lib/idiomas";
import { niveis } from "@/lib/atividades/modelo";
import { mensagemDeLimite } from "@/lib/limites";
import { exigirPapel } from "@/lib/perfil";
import { criarClienteAdmin } from "@/lib/supabase/admin";
import { criarClienteServidor } from "@/lib/supabase/servidor";

const tx = async () => (await obterDicionario()).erros;

export async function criarTurma(_estado: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  const professor = await exigirPapel("professor");

  const nome = String(formData.get("nome") ?? "").trim();
  const tipo = String(formData.get("tipo") ?? "materia");
  const idiomaEnsinado = String(formData.get("idioma_ensinado") ?? "");
  const idiomaInstrucao = String(formData.get("idioma_instrucao") ?? "");
  const materia = String(formData.get("materia") ?? "").trim().slice(0, 80);
  const nivelEscolhido = String(formData.get("nivel") ?? "");
  const nivel = (niveis as readonly string[]).includes(nivelEscolhido) ? nivelEscolhido : null;
  if (!nome) return { erro: (await tx()).nomeTurma };
  const palavrao = await avisoPalavrao(nome, materia);
  if (palavrao) return { erro: palavrao };
  if (tipo === "materia") {
    if (!materia) return { erro: (await tx()).escrevaMateriaTurma };
  } else if (!ehIdioma(idiomaEnsinado) || !ehIdioma(idiomaInstrucao)) {
    return { erro: (await tx()).doisIdiomas };
  }
  const assunto =
    tipo === "materia"
      ? { materia, idioma_ensinado: null, idioma_instrucao: null }
      : { materia: "", idioma_ensinado: idiomaEnsinado, idioma_instrucao: idiomaInstrucao, nivel };

  const supabase = await criarClienteServidor();
  const { data, error } = await supabase
    .from("turma")
    .insert({ professor_id: professor.id, nome, ...assunto })
    .select("id")
    .single();

  if (error) return { erro: mensagemDeLimite(error.message) ?? "Não foi possível criar a turma." };

  revalidatePath("/professor");
  redirect(`/professor/turmas/${data.id}`);
}

/** Convites por e-mail (contas novas) que cada professor pode mandar em 24 horas. */
const LIMITE_CONVITES_POR_DIA = 50;

export async function convidarAluno(_estado: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  const professor = await exigirPapel("professor");

  const turmaId = String(formData.get("turma_id") ?? "");
  const nome = String(formData.get("nome") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!nome || !email) return { erro: (await tx()).nomeEmailAluno };
  const palavrao = await avisoPalavrao(nome);
  if (palavrao) return { erro: palavrao };
  if (formData.get("autorizacao") !== "on") {
    return { erro: (await tx()).confirmeAluno };
  }

  // Confere pelo RLS que a turma é deste professor antes de usar o cliente admin.
  const supabase = await criarClienteServidor();
  const { data: turma } = await supabase.from("turma").select("id").eq("id", turmaId).single();
  if (!turma) return { erro: (await tx()).turmaNaoEncontrada };

  const admin = criarClienteAdmin();
  const { data: existente } = await admin.from("perfil").select("id, papel").eq("email", email).maybeSingle();

  let alunoId = existente?.id;
  if (existente && existente.papel !== "aluno") return { erro: (await tx()).emailProfessor };

  if (!alunoId) {
    // Cada convite novo manda um e-mail: limite por dia para ninguém usar a Repasa para mandar spam.
    const desde = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count, error: erroContagem } = await admin
      .from("convite_envio")
      .select("id", { count: "exact", head: true })
      .eq("professor_id", professor.id)
      .gte("criado_em", desde);
    if (erroContagem) return { erro: (await tx()).naoEnviouConvite };
    if ((count ?? 0) >= LIMITE_CONVITES_POR_DIA) {
      return {
        erro: fmt((await tx()).limiteConvites, { n: LIMITE_CONVITES_POR_DIA }),
      };
    }
    await admin.from("convite_envio").insert({ professor_id: professor.id, email });

    const origem = (await headers()).get("origin") ?? "";
    const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
      data: { nome, papel: "aluno" },
      redirectTo: `${origem}/auth/convite`,
    });
    if (error || !data.user) return { erro: fmt((await tx()).naoEnviouConviteErro, { erro: error?.message ?? (await tx()).erroDesconhecido }) };
    alunoId = data.user.id;
  }

  const { error } = await admin.from("turma_aluno").insert({ turma_id: turma.id, aluno_id: alunoId });
  if (error) {
    if (error.code === "23505") return { erro: (await tx()).alunoJaNaTurma };
    return { erro: mensagemDeLimite(error.message) ?? "Não foi possível adicionar o aluno." };
  }

  revalidatePath(`/professor/turmas/${turma.id}`);
  return {
    sucesso: existente ? fmt((await tx()).alunoAdicionado, { nome }) : fmt((await tx()).conviteEnviado, { email }),
  };
}

export async function salvarHorario(_estado: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  await exigirPapel("professor");

  const id = String(formData.get("id") ?? "");
  const turmaId = String(formData.get("turma_id") ?? "");
  const dia = Number(formData.get("dia_semana"));
  const hora = String(formData.get("hora_inicio") ?? "");
  const duracao = Number(formData.get("duracao_min"));
  if (!Number.isInteger(dia) || dia < 0 || dia > 6) return { erro: (await tx()).diaSemana };
  if (!/^\d{2}:\d{2}$/.test(hora)) return { erro: (await tx()).horarioInicio };
  if (!Number.isInteger(duracao) || duracao < 15 || duracao > 480) return { erro: (await tx()).duracaoAula };

  const supabase = await criarClienteServidor();
  const valores = { dia_semana: dia, hora_inicio: hora, duracao_min: duracao };
  const { error } = id
    ? await supabase.from("turma_horario").update(valores).eq("id", id)
    : await supabase.from("turma_horario").insert({ turma_id: turmaId, ...valores });
  if (error) {
    if (error.code === "23505") return { erro: (await tx()).aulaRepetida };
    return { erro: (await tx()).naoSalvouHorario };
  }

  revalidatePath(`/professor/turmas/${turmaId}`);
  return { sucesso: id ? (await tx()).horarioAtualizado : (await tx()).horarioAdicionado };
}

export async function removerHorario(formData: FormData) {
  await exigirPapel("professor");
  const id = String(formData.get("id") ?? "");
  const turmaId = String(formData.get("turma_id") ?? "");
  const supabase = await criarClienteServidor();
  await supabase.from("turma_horario").delete().eq("id", id);
  revalidatePath(`/professor/turmas/${turmaId}`);
}
