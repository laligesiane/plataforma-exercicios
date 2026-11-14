import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Cabecalho } from "@/components/Cabecalho";
import { Icone } from "@/components/jogos/Icones";
import { Jogo } from "@/components/jogos/Jogo";
import { obterDicionario } from "@/i18n/servidor";
import { cartoesUteis, infoDoJogo } from "@/lib/documento/jogos";
import { obterPerfil } from "@/lib/perfil";
import { cartoesCompartilhados } from "../../../dados";

type Params = { params: Promise<{ chave: string; modo: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { modo } = await params;
  const t = (await obterDicionario()).jogos;
  const info = infoDoJogo(modo);
  return { title: `${info ? t.lista[info.modo].nome : t.jogo} · Repasa`, robots: { index: false, follow: false } };
}

/** Um jogo do resumo compartilhado por link (os mesmos jogos do resumo do aluno). */
export default async function JogarCompartilhado({ params }: Params) {
  const { chave, modo } = await params;
  const info = infoDoJogo(modo);
  if (!info) notFound();
  if (!(await obterPerfil())) redirect(`/entrar?proximo=${encodeURIComponent(`/compartilhado/${chave}/jogar/${modo}`)}`);
  const dados = await cartoesCompartilhados(chave);
  if (!dados) redirect(`/compartilhado/${chave}`);
  const { resumo, titulo, cartoes } = dados;
  const t = (await obterDicionario()).jogos;
  if (cartoesUteis(info.modo, cartoes) < info.minimo) redirect(`/compartilhado/${chave}`);

  return (
    <>
      <Cabecalho />
      <main className="mx-auto w-full max-w-xl px-4 pt-8 pb-16">
        <Link href={`/compartilhado/${chave}#jogar-compartilhado`} className="text-sm font-bold text-primaria hover:underline">
          ← {t.outros}
        </Link>
        <h1 className="mt-3 flex items-center gap-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
          <Icone nome={info.modo} className="size-7 text-primaria" /> {t.lista[info.modo].nome}
        </h1>
        <p className="mt-1 mb-5 text-sm text-tinta-suave">{titulo}</p>
        <Jogo modo={info.modo} cartoes={cartoes} resumoId={resumo.id} semente={crypto.randomUUID()} hrefJogos={`/compartilhado/${chave}`} />
      </main>
    </>
  );
}
