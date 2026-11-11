/** Tamanho do código: o app autenticador usa sempre 6; o do e-mail segue o "Email OTP Length" do Supabase (6 a 10). */
export type TamanhoCodigo = { min: number; max: number };
export const CODIGO_APP: TamanhoCodigo = { min: 6, max: 6 };
export const CODIGO_EMAIL: TamanhoCodigo = { min: 6, max: 10 };

/**
 * Tira o código de qualquer texto: "12345678", "1234 5678", "123-456" ou um trecho do e-mail colado inteiro
 * ("Seu código é 12345678"). Sem um bloco do tamanho certo, fica só com os dígitos (até o máximo).
 */
export function extrairCodigo(texto: string, { min, max }: TamanhoCodigo = CODIGO_APP): string {
  const bloco = texto.match(new RegExp(`(?<!\\d)\\d(?:[ -]?\\d){${min - 1},${max - 1}}(?!\\d)`));
  if (bloco) return bloco[0].replace(/\D/g, "");
  return texto.replace(/\D/g, "").slice(0, max);
}
