import { fmt } from "@/i18n/config";
import { obterDicionario } from "@/i18n/servidor";
import type { Metadata } from "next";
import Link from "next/link";
import { Cabecalho } from "@/components/Cabecalho";
import { CARTOES_POR_RODADA } from "@/lib/documento/cartoes";
import { ListaJogos } from "@/components/jogos/ListaJogos";
import { carregarCartoes } from "./dados";

export async function generateMetadata(): Promise<Metadata> {
  const d = await obterDicionario();
  return { title: `${d.jogos.tituloPagina} · Repasa` };
}

export default async function JogosDoResumo({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { titulo, cartoes } = await carregarCartoes(id);
  const d = await obterDicionario();
  const t = d.jogos;

  return (
    <>
      <Cabecalho />
      <main className="mx-auto w-full max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <Link href={`/aluno/resumos/${id}`} className="text-sm font-bold text-primaria hover:underline">
          ← {d.resumo.voltarResumo}
        </Link>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight">{fmt(t.titulo, { titulo })}</h1>
        <p className="mt-2 mb-6 text-tinta-suave">
          {fmt(t.explica, { n: CARTOES_POR_RODADA })}
          {cartoes.length > CARTOES_POR_RODADA ? fmt(t.explicaMais, { total: cartoes.length }) : "."}
        </p>
        <ListaJogos cartoes={cartoes} base={`/aluno/resumos/${id}/jogar`} />
      </main>
    </>
  );
}
