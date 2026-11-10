"use server";

import { fmt } from "@/i18n/config";
import { obterDicionario } from "@/i18n/servidor";
import { revalidatePath } from "next/cache";
import type { EstadoFormulario } from "@/components/ui/Mensagem";
import { validarItensImportados } from "@/lib/importar-calendario";
import { exigirPapel } from "@/lib/perfil";
import { criarClienteServidor } from "@/lib/supabase/servidor";

const tx = async () => (await obterDicionario()).erros;

/** Salva no calendário da turma o que o professor revisou e deixou marcado. */
export async function importarDatasTurma(turmaId: string, itensJson: string): Promise<EstadoFormulario> {
  await exigirPapel("professor");
  let bruto: unknown;
  try {
    bruto = JSON.parse(itensJson);
  } catch {
    return { erro: (await tx()).naoLeuLista };
  }
  const r = validarItensImportados(bruto);
  if ("erro" in r) return { erro: r.erro };

  const supabase = await criarClienteServidor();
  // O RLS já barra turma de outro professor; aqui a mensagem fica mais clara.
  const { data: turma } = await supabase.from("turma").select("id").eq("id", turmaId).maybeSingle();
  if (!turma) return { erro: (await tx()).turmaNaoEncontrada };

  const { error } = await supabase.from("data_turma").insert(r.itens.map((i) => ({ turma_id: turmaId, ...i })));
  if (error) return { erro: (await tx()).nadaSalvo };

  revalidatePath(`/professor/turmas/${turmaId}`);
  revalidatePath("/aluno/agenda");
  const n = r.itens.length;
  return { sucesso: n === 1 ? (await tx()).datasTurma1 : fmt((await tx()).datasTurmaN, { n }) };
}

export async function apagarDataTurma(formData: FormData) {
  await exigirPapel("professor");
  const turmaId = String(formData.get("turma_id") ?? "");
  const supabase = await criarClienteServidor();
  await supabase.from("data_turma").delete().eq("id", String(formData.get("id") ?? ""));
  revalidatePath(`/professor/turmas/${turmaId}`);
  revalidatePath("/aluno/agenda");
}
