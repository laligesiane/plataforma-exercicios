/**
 * Lançamento grátis da Repasa (decidido em 11/11/2026): tudo grátis e sem limites até a Repasa ter um bom público.
 * Quem cria a conta durante o lançamento vira "membro fundador" e ganha condições especiais quando os planos chegarem.
 *
 * Para encerrar o lançamento, coloque a data do fim em FIM_DO_LANCAMENTO (ex.: "2027-03-01T00:00:00-03:00").
 * A faixa some do site e só quem criou a conta antes dessa data continua com o selo.
 * Ninguém precisa de coluna nova: o selo vem da data de cadastro (perfil.criado_em).
 */
export const FIM_DO_LANCAMENTO: string | null = null;

/** true enquanto o lançamento grátis está valendo (faixa no site e no cadastro). */
export function emLancamento(agora: Date = new Date()): boolean {
  return FIM_DO_LANCAMENTO == null || agora < new Date(FIM_DO_LANCAMENTO);
}

/** true para quem criou a conta durante o lançamento. */
export function ehMembroFundador(criadoEm: string | null | undefined): boolean {
  if (!criadoEm) return false;
  return FIM_DO_LANCAMENTO == null || new Date(criadoEm) < new Date(FIM_DO_LANCAMENTO);
}
