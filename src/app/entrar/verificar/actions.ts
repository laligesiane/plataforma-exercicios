"use server";

import { obterDicionario } from "@/i18n/servidor";
import { redirect } from "next/navigation";
import type { EstadoFormulario } from "@/components/ui/Mensagem";
import { destinoDepoisDoLogin } from "@/lib/auth/depois-do-login";
import { criarClienteServidor } from "@/lib/supabase/servidor";

const tx = async () => (await obterDicionario()).erros;

/** Segunda etapa do login: código de 6 dígitos do app autenticador. */
export async function verificarSegundaEtapa(_estado: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  const codigo = String(formData.get("codigo") ?? "").replace(/\D/g, "");
  if (codigo.length !== 6) return { erro: (await tx()).seisNumeros };

  const supabase = await criarClienteServidor();
  const { data: fatores } = await supabase.auth.mfa.listFactors();
  const fator = fatores?.totp[0];
  if (!fator) redirect("/entrar");

  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: fator.id, code: codigo });
  if (error) return { erro: (await tx()).codigoErradoRelogio };

  redirect(await destinoDepoisDoLogin(String(formData.get("proximo") ?? "")));
}
