import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Resumo solto, sem turma e sem matéria escolhida: ele vai para uma matéria "Meus resumos"
 * que a Repasa cria sozinha na primeira vez (sem curso). Assim ninguém precisa criar curso,
 * matéria ou turma antes de escrever, e o banco continua igual (todo resumo é de uma turma ou de uma matéria).
 * O nome sai no idioma da pessoa; os três nomes valem para achar a matéria de novo se ela trocar de idioma.
 */
export const NOMES_MATERIA_PESSOAL = ["Meus resumos", "Mis resúmenes", "My summaries"];

export async function acharMateriaPessoal(supabase: SupabaseClient): Promise<string | null> {
  const { data } = await supabase
    .from("materia")
    .select("id")
    .in("nome", NOMES_MATERIA_PESSOAL)
    .is("curso_id", null)
    .order("criada_em")
    .limit(1);
  return (data?.[0]?.id as string | undefined) ?? null;
}

/** A matéria "Meus resumos" de quem está logado, criada agora se ainda não existir. */
export async function materiaPessoal(supabase: SupabaseClient, nome: string): Promise<string | null> {
  const existente = await acharMateriaPessoal(supabase);
  if (existente) return existente;
  const { data } = await supabase.from("materia").insert({ nome, cor: "menta", curso_id: null }).select("id").single();
  return (data?.id as string | undefined) ?? null;
}
