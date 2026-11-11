/**
 * Captcha (Cloudflare Turnstile) no cadastro, na entrada e no "esqueci minha senha".
 * Só liga quando NEXT_PUBLIC_TURNSTILE_SITE_KEY está na Vercel. A chave secreta fica no Supabase
 * (Authentication › Attack Protection › Enable Captcha), que confere o token em cada pedido.
 * Ordem certa: primeiro a chave na Vercel e o deploy, depois ligar no Supabase.
 */
export const CHAVE_SITE_TURNSTILE = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

/** Nome do campo que o Turnstile coloca sozinho no formulário. */
export const CAMPO_CAPTCHA = "cf-turnstile-response";

/** Token do captcha enviado pelo formulário, no formato que o Supabase espera (ou nada, com o captcha desligado). */
export function opcaoCaptcha(formData: FormData): { captchaToken?: string } {
  const token = String(formData.get(CAMPO_CAPTCHA) ?? "");
  return token ? { captchaToken: token } : {};
}

/** true quando o Supabase recusou o pedido por causa do captcha. */
export function erroDeCaptcha(erro: { message?: string; code?: string } | null | undefined): boolean {
  if (!erro) return false;
  return erro.code === "captcha_failed" || (erro.message ?? "").toLowerCase().includes("captcha");
}
