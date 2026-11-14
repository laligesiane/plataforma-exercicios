"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { EstadoFormulario } from "@/components/ui/Mensagem";
import { obterDicionario, obterIdioma } from "@/i18n/servidor";
import { ehUuid } from "@/lib/atividades/modelo";
import { marcarEvento } from "@/lib/analytics/servidor";
import { validarMapa } from "@/lib/mapas";
import { textosDoObjeto } from "@/lib/palavroes";
import { avisoPalavrao } from "@/lib/palavroes/servidor";
import { exigirPapel } from "@/lib/perfil";
import { lerConteudo, lerCorResumo } from "@/lib/resumos";
import { materiaPessoal } from "@/lib/resumos-pessoais";
import { criarClienteServidor } from "@/lib/supabase/servidor";

const tx = async () => (await obterDicionario()).erros;

/**
 * Resumo do professor sem turma: fica só com ele (numa matéria "Meus resumos" que ninguém mais vê)
 * até ele enviar para uma turma. Cria (sem id) ou atualiza (com id).
 */
export async function salvarResumoPessoal(_estado: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  await exigirPapel("professor");

  const id = String(formData.get("id") ?? "");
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
  const valores = { titulo, texto, conteudo, mapa, cor: lerCorResumo(formData.get("cor")) };
  if (id) {
    const { error } = await supabase
      .from("resumo")
      .update({ ...valores, atualizado_em: new Date().toISOString() })
      .eq("id", id)
      .not("materia_id", "is", null);
    if (error) return { erro: (await tx()).naoSalvouResumo };
  } else {
    const materiaId = await materiaPessoal(supabase, (await obterDicionario()).resumo.materiaPessoal);
    if (!materiaId) return { erro: (await tx()).naoSalvouResumo };
    const { error } = await supabase.from("resumo").insert({ materia_id: materiaId, ...valores, idioma: await obterIdioma() });
    if (error) return { erro: (await tx()).naoSalvouResumo };
    await marcarEvento("resumo_criado", { papel: "professor" });
  }

  revalidatePath("/professor/resumos");
  redirect("/professor/resumos");
}

export async function apagarResumoPessoal(formData: FormData) {
  await exigirPapel("professor");
  const supabase = await criarClienteServidor();
  await supabase.from("resumo").delete().eq("id", String(formData.get("id") ?? "")).not("materia_id", "is", null);
  revalidatePath("/professor/resumos");
  redirect("/professor/resumos");
}

/**
 * Leva o resumo sem turma para uma turma, como rascunho: cria o resumo na turma e apaga o solto.
 * (O banco não deixa trocar a matéria por uma turma na mesma linha, por causa das permissões de cada lado.)
 */
export async function enviarResumoParaTurma(_estado: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  await exigirPapel("professor");
  const id = String(formData.get("id") ?? "");
  const turmaId = String(formData.get("turma_id") ?? "");
  if (!ehUuid(id) || !ehUuid(turmaId)) return { erro: (await tx()).naoSalvouResumo };

  const supabase = await criarClienteServidor();
  const { data: resumo } = await supabase
    .from("resumo")
    .select("titulo, texto, conteudo, mapa, cor, idioma")
    .eq("id", id)
    .not("materia_id", "is", null)
    .maybeSingle();
  if (!resumo) return { erro: (await tx()).naoEncontramosResumo };

  const { data: novo, error } = await supabase
    .from("resumo")
    .insert({ ...resumo, turma_id: turmaId, publicado: false, idioma: resumo.idioma ?? (await obterIdioma()) })
    .select("id")
    .single();
  if (error || !novo) return { erro: (await tx()).naoSalvouResumo };
  await supabase.from("resumo").delete().eq("id", id);

  revalidatePath("/professor/resumos");
  revalidatePath(`/professor/turmas/${turmaId}`);
  redirect(`/professor/turmas/${turmaId}/resumos/${novo.id}`);
}
