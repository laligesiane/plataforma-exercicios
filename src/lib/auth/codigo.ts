export const TAMANHO_CODIGO = 6;

/**
 * Tira o código de 6 números de qualquer texto: "123456", "123 456" ou um trecho do e-mail colado inteiro
 * ("Seu código é 123456"). Sem um bloco de 6 números, fica só com os dígitos (no máximo 6).
 */
export function extrairCodigo(texto: string): string {
  const bloco = texto.match(/(?<!\d)\d{3}[\s-]?\d{3}(?!\d)/);
  if (bloco) return bloco[0].replace(/\D/g, "");
  return texto.replace(/\D/g, "").slice(0, TAMANHO_CODIGO);
}
