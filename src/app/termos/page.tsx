import type { Metadata } from "next";
import { obterDicionario, obterIdioma } from "@/i18n/servidor";
import { TermosEn } from "./TermosEn";
import { TermosEs } from "./TermosEs";
import { TermosPt } from "./TermosPt";

export async function generateMetadata(): Promise<Metadata> {
  const d = (await obterDicionario()).legal;
  return { title: `${d.termosTitulo} · Repasa`, description: d.termosDescricao, alternates: { canonical: "/termos" } };
}

/** O texto em português é o oficial; espanhol e inglês são traduções (com aviso no topo). */
export default async function Termos() {
  const idioma = await obterIdioma();
  if (idioma === "es") return <TermosEs />;
  if (idioma === "en") return <TermosEn />;
  return <TermosPt />;
}
