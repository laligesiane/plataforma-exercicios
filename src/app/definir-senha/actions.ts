"use server";

import { obterDicionario } from "@/i18n/servidor";
import { redirect } from "next/navigation";
import type { EstadoFormulario } from "@/components/ui/Mensagem";
import { obterPerfil, paginaInicial } from "@/lib/perfil";
import { criarClienteServidor } from "@/lib/supabase/servidor";

const tx = async () => (await obterDicionario()).erros;

export async function definirSenha(_estado: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  const senha = String(formData.get("senha") ?? "");
  const confirmacao = String(formData.get("confirmacao") ?? "");
  if (senha.length < 8) return { erro: (await tx()).senhaCurta };
  if (senha !== confirmacao) return { erro: (await tx()).senhasDiferentes };

  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.updateUser({ password: senha });
  if (error) return { erro: (await tx()).naoSalvouSenhaLink };

  const perfil = await obterPerfil();
  redirect(perfil ? paginaInicial(perfil.papel) : "/");
}
