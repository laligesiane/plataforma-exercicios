"use server";

import { obterDicionario } from "@/i18n/servidor";
import { revalidatePath } from "next/cache";
import { BUCKET_FOTO, fotoValida } from "@/lib/foto";
import { criarClienteServidor } from "@/lib/supabase/servidor";

const tx = async () => (await obterDicionario()).erros;

type Resultado = { erro?: string };

/** Guarda no perfil a foto que o navegador acabou de enviar e apaga a anterior. */
export async function salvarFoto(caminho: string): Promise<Resultado> {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { erro: (await tx()).entreTrocarFoto };
  if (!fotoValida(caminho, user.id)) return { erro: (await tx()).naoSalvouFoto };

  const { data: antes } = await supabase.from("perfil").select("foto").eq("id", user.id).single();
  const { error } = await supabase.from("perfil").update({ foto: caminho }).eq("id", user.id);
  if (error) {
    await supabase.storage.from(BUCKET_FOTO).remove([caminho]);
    return { erro: (await tx()).naoSalvouFotoTente };
  }
  if (antes?.foto && antes.foto !== caminho) await supabase.storage.from(BUCKET_FOTO).remove([antes.foto]);
  revalidatePath("/", "layout");
  return {};
}

export async function removerFoto(): Promise<Resultado> {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { erro: (await tx()).entreRemoverFoto };

  const { data: antes } = await supabase.from("perfil").select("foto").eq("id", user.id).single();
  const { error } = await supabase.from("perfil").update({ foto: null }).eq("id", user.id);
  if (error) return { erro: (await tx()).naoRemoveuFoto };
  if (antes?.foto) await supabase.storage.from(BUCKET_FOTO).remove([antes.foto]);
  revalidatePath("/", "layout");
  return {};
}
