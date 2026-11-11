/** Número que aparece no menu ao lado de cada aba (chave do menu → quantos). Só conta o que ainda pede ação. */
export type Avisos = Partial<Record<"atividades" | "turmas", number>>;

// Contas puras dos avisos do menu (testáveis sem Supabase).

/** Atividades das turmas que o aluno ainda nem abriu: somem do contador assim que ele responde algo ou envia. */
export function contarAtividadesNovas(atribuidas: { id: string; publicada: boolean }[], respondidas: Set<string>, enviadas: Set<string>) {
  const ids = new Set(atribuidas.filter((a) => a.publicada).map((a) => a.id));
  return [...ids].filter((id) => !respondidas.has(id) && !enviadas.has(id)).length;
}

/** Produções (escrita ou áudio) ainda sem correção: o que a professora tem para corrigir. */
export function contarSemCorrecao(producoes: { correcao: unknown }[]) {
  return producoes.filter((p) => !p.correcao || (Array.isArray(p.correcao) && p.correcao.length === 0)).length;
}

