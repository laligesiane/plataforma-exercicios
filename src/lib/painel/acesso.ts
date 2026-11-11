/**
 * Quem pode abrir o painel de controle (/painel): só os e-mails listados em PAINEL_EMAILS,
 * separados por vírgula, configurado na Vercel. Sem a variável, ninguém entra.
 */
export function emailsDoPainel(valor: string | undefined = process.env.PAINEL_EMAILS): string[] {
  return (valor ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.includes("@"));
}

export function podeVerPainel(email: string | null | undefined, lista: string[] = emailsDoPainel()): boolean {
  if (!email) return false;
  return lista.includes(email.trim().toLowerCase());
}

/** "AAAA-MM-DD" no horário de Brasília. */
export function diaBrasilia(data: Date): string {
  return data.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
}

/** Cadastros por dia nos últimos `dias` dias (o último é hoje), contando também os dias sem ninguém. */
export function cadastrosPorDia(datas: string[], dias: number, agora = new Date()): { dia: string; total: number }[] {
  const contagem = new Map<string, number>();
  for (const d of datas) {
    const dia = diaBrasilia(new Date(d));
    contagem.set(dia, (contagem.get(dia) ?? 0) + 1);
  }
  const resultado: { dia: string; total: number }[] = [];
  for (let i = dias - 1; i >= 0; i--) {
    const dia = diaBrasilia(new Date(agora.getTime() - i * 86_400_000));
    resultado.push({ dia, total: contagem.get(dia) ?? 0 });
  }
  return resultado;
}
