"use server";

import { revalidatePath } from "next/cache";
import { ehUuid, niveis } from "@/lib/atividades/modelo";
import { exigirPapel } from "@/lib/perfil";
import { criarClienteServidor } from "@/lib/supabase/servidor";

/** Troca o nível (A1 a C2) de uma turma de idioma. Vazio tira o nível. */
export async function salvarNivelTurma(formData: FormData) {
  await exigirPapel("professor");
  const turmaId = String(formData.get("turma_id") ?? "");
  const escolhido = String(formData.get("nivel") ?? "");
  if (!ehUuid(turmaId)) return;
  const nivel = (niveis as readonly string[]).includes(escolhido) ? escolhido : null;
  const supabase = await criarClienteServidor();
  // Só turmas de idioma têm nível; a política da tabela já limita ao professor dono.
  await supabase.from("turma").update({ nivel }).eq("id", turmaId).not("idioma_ensinado", "is", null);
  revalidatePath(`/professor/turmas/${turmaId}`);
  revalidatePath("/professor");
}
