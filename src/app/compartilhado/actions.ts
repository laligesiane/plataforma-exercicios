"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { obterDicionario } from "@/i18n/servidor";
import { ehUuid } from "@/lib/atividades/modelo";
import { marcarEvento } from "@/lib/analytics/servidor";
import { exigirLogin } from "@/lib/perfil";
import { materiaPessoal } from "@/lib/resumos-pessoais";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import { carregarCompartilhado } from "./dados";

type Resposta = { chave?: string | null; erro?: string };

/**
 * Cria (ou reaproveita) o link de compartilhar de um resumo seu. Só o autor consegue,
 * pelas regras do banco, e só resumos pessoais (de matéria).
 */
export async function compartilharResumo(id: string): Promise<Resposta> {
  await exigirLogin();
  const erro = (await obterDicionario()).compartilhar.erro;
  if (!ehUuid(id)) return { erro };
  const supabase = await criarClienteServidor();
  const { data: atual, error: erroLeitura } = await supabase
    .from("resumo")
    .select("link_compartilhado")
    .eq("id", id)
    .not("materia_id", "is", null)
    .maybeSingle();
  if (erroLeitura || !atual) return { erro };
  if (atual.link_compartilhado) return { chave: atual.link_compartilhado as string };

  const chave = crypto.randomUUID();
  const { data, error } = await supabase
    .from("resumo")
    .update({ link_compartilhado: chave })
    .eq("id", id)
    .not("materia_id", "is", null)
    .select("id");
  if (error || !data?.length) return { erro };
  await marcarEvento("resumo_compartilhado");
  return { chave };
}

/** Apaga a chave: o link antigo para de funcionar na hora. */
export async function pararDeCompartilhar(id: string): Promise<Resposta> {
  await exigirLogin();
  const erro = (await obterDicionario()).compartilhar.erro;
  if (!ehUuid(id)) return { erro };
  const supabase = await criarClienteServidor();
  const { error } = await supabase.from("resumo").update({ link_compartilhado: null }).eq("id", id).not("materia_id", "is", null);
  if (error) return { erro };
  return { chave: null };
}

/** Quem recebeu o link guarda uma cópia nos próprios resumos ("Meus resumos"), para editar à vontade. */
export async function salvarCopiaCompartilhada(chave: string): Promise<{ erro: string } | void> {
  const perfil = await exigirLogin();
  const d = await obterDicionario();
  const resumo = await carregarCompartilhado(chave);
  if (!resumo) return { erro: d.compartilhar.linkInvalido };

  const supabase = await criarClienteServidor();
  const materiaId = await materiaPessoal(supabase, d.resumo.materiaPessoal);
  if (!materiaId) return { erro: d.compartilhar.naoSalvou };
  const { data: novo, error } = await supabase
    .from("resumo")
    .insert({
      materia_id: materiaId,
      titulo: resumo.titulo,
      texto: resumo.texto,
      conteudo: resumo.conteudo,
      mapa: resumo.mapa,
      cor: resumo.cor ?? "menta",
    })
    .select("id")
    .single();
  if (error || !novo) return { erro: d.compartilhar.naoSalvou };
  await marcarEvento("resumo_copiado", { papel: perfil.papel });

  if (perfil.papel === "professor") {
    revalidatePath("/professor/resumos");
    redirect(`/professor/resumos/pessoal/${novo.id}`);
  }
  revalidatePath("/aluno/cursos", "layout");
  redirect(`/aluno/resumos/${novo.id}`);
}
