"use server";

import { fmt } from "@/i18n/config";
import { obterDicionario } from "@/i18n/servidor";
import { avisoPalavrao } from "@/lib/palavroes/servidor";
import { revalidatePath } from "next/cache";
import type { EstadoFormulario } from "@/components/ui/Mensagem";
import { lerModelo, MAX_MENSAGEM_WHATSAPP, MODALIDADES, normalizarApelido, normalizarRede, problemaDaRede, problemaDoApelido, REDES, type Rede } from "@/lib/paginaProfessor";
import { obterPerfil } from "@/lib/perfil";
import { lerCorResumo } from "@/lib/resumos";
import { criarClienteServidor } from "@/lib/supabase/servidor";

const tx = async () => (await obterDicionario()).erros;

export async function salvarPaginaProfessor(_estado: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  const perfil = await obterPerfil();
  if (perfil?.papel !== "professor") return { erro: (await tx()).soProfessores };

  const texto = (campo: string, max: number) => String(formData.get(campo) ?? "").trim().slice(0, max);
  const apelido = normalizarApelido(String(formData.get("apelido") ?? ""));
  const nome = texto("nome", 80);
  const problema = problemaDoApelido(apelido);
  if (problema) return { erro: problema };
  if (!nome) return { erro: (await tx()).nomePagina };

  const redes = {} as Record<Rede, string>;
  for (const rede of REDES) {
    redes[rede] = normalizarRede(rede, texto(rede, 200));
    const erro = problemaDaRede(rede, redes[rede]);
    if (erro) return { erro };
  }

  const anoAtual = new Date().getFullYear();
  const desdeTexto = texto("ensina_desde", 4);
  const ensinaDesde = desdeTexto ? Number(desdeTexto) : null;
  if (ensinaDesde !== null && (!Number.isInteger(ensinaDesde) || ensinaDesde < 1950 || ensinaDesde > anoAtual)) {
    return { erro: fmt((await tx()).anoEnsino, { ano: anoAtual }) };
  }
  const modalidade = texto("modalidade", 20);
  const palavrao = await avisoPalavrao(apelido, nome, ...["destaque", "bio", "materias", "formacao", "cidade", "contato", "mensagem_whatsapp"].map((c) => texto(c, 1500)));
  if (palavrao) return { erro: palavrao };

  const supabase = await criarClienteServidor();
  const { error } = await supabase.from("pagina_professor").upsert(
    {
      professor_id: perfil.id,
      apelido,
      nome,
      destaque: texto("destaque", 120),
      bio: texto("bio", 1500),
      materias: texto("materias", 200),
      formacao: texto("formacao", 300),
      cidade: texto("cidade", 80),
      modalidade: modalidade in MODALIDADES ? modalidade : "",
      ensina_desde: ensinaDesde,
      contato: texto("contato", 200),
      ...redes,
      cor: lerCorResumo(formData.get("cor")),
      modelo: lerModelo(formData.get("modelo")),
      mensagem_whatsapp: texto("mensagem_whatsapp", MAX_MENSAGEM_WHATSAPP),
      publicada: formData.get("publicada") === "on",
      na_busca: formData.get("na_busca") === "on",
      atualizada_em: new Date().toISOString(),
    },
    { onConflict: "professor_id" },
  );
  if (error) {
    if (error.code === "23505") return { erro: (await tx()).enderecoUsado };
    if (error.code === "PGRST204" || error.code === "42703") {
      const erros = await tx();
      if (/na_busca/.test(error.message)) return { erro: erros.falta0046 };
      return { erro: /modelo|mensagem_whatsapp/.test(error.message) ? erros.falta0045 : erros.falta0038 };
    }
    return { erro: (await tx()).naoSalvouPagina };
  }
  revalidatePath("/professor/site");
  revalidatePath(`/p/${apelido}`);
  return { sucesso: formData.get("publicada") === "on" ? fmt((await tx()).paginaNoAr, { apelido }) : (await tx()).paginaRascunho };
}
