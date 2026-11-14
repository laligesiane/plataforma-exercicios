import "server-only";
import { ehUuid } from "@/lib/atividades/modelo";
import { cartoesDoDocumento } from "@/lib/documento/cartoes";
import { documentoDoResumo, tituloResumo, type Resumo } from "@/lib/resumos";
import { criarClienteServidor } from "@/lib/supabase/servidor";

export type ResumoCompartilhado = Resumo & { sou_autor: boolean; autor_nome: string | null; materia_nome: string | null };

/**
 * O resumo de um link de compartilhar (só para quem entrou na conta). O banco devolve nada se a chave
 * não existir mais ("parar de compartilhar") ou se a pessoa não tiver entrado.
 */
export async function carregarCompartilhado(chave: string): Promise<ResumoCompartilhado | null> {
  if (!ehUuid(chave)) return null;
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase.rpc("resumo_compartilhado", { chave });
  if (error || !Array.isArray(data) || data.length === 0) return null;
  const r = data[0] as Omit<ResumoCompartilhado, "turma_id" | "aula_id">;
  return { ...r, turma_id: "", aula_id: null } as ResumoCompartilhado;
}

/** O resumo do link e os cartões dos jogos que saem dele. */
export async function cartoesCompartilhados(chave: string) {
  const resumo = await carregarCompartilhado(chave);
  if (!resumo) return null;
  return { resumo, titulo: tituloResumo(resumo), cartoes: cartoesDoDocumento(documentoDoResumo(resumo)) };
}
