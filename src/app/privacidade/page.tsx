import type { Metadata } from "next";
import { obterDicionario, obterIdioma } from "@/i18n/servidor";
import { PrivacidadeEn } from "./PrivacidadeEn";
import { PrivacidadeEs } from "./PrivacidadeEs";
import { PrivacidadePt } from "./PrivacidadePt";

export async function generateMetadata(): Promise<Metadata> {
  const d = (await obterDicionario()).legal;
  return { title: `${d.privacidadeTitulo} · Repasa`, description: d.privacidadeDescricao, alternates: { canonical: "/privacidade" } };
}

/** O texto em português é o oficial; espanhol e inglês são traduções (com aviso no topo). */
export default async function Privacidade() {
  const idioma = await obterIdioma();
  if (idioma === "es") return <PrivacidadeEs />;
  if (idioma === "en") return <PrivacidadeEn />;
  return <PrivacidadePt />;
}
