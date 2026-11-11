import Link from "next/link";
import type { ReactNode } from "react";
import { Cabecalho } from "@/components/Cabecalho";
import { obterDicionario } from "@/i18n/servidor";

/** Molde das páginas de texto (privacidade, termos, sugestões): título, data e seções com leitura confortável. */
export function PaginaTexto({ titulo, subtitulo, aviso, children }: { titulo: string; subtitulo?: string; aviso?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Cabecalho />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pt-8 pb-24">
        <h1 className="text-3xl leading-tight font-extrabold tracking-tight">{titulo}</h1>
        {subtitulo && <p className="mt-2 text-sm text-tinta-suave">{subtitulo}</p>}
        {aviso && <p className="mt-3 rounded-xl bg-suave px-3.5 py-2.5 text-sm text-tinta-suave">{aviso}</p>}
        <div className="mt-6 space-y-7 leading-relaxed text-tinta-suave">{children}</div>
        <RodapeLegal />
      </main>
    </div>
  );
}

export function Secao({ titulo, children, id }: { titulo: string; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-20">
      <h2 className="mb-2 text-lg font-extrabold text-tinta">{titulo}</h2>
      <div className="space-y-2">{children}</div>
    </section>
  );
}

export function Lista({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-1.5 pl-5">{children}</ul>;
}

/** Links entre as páginas de texto, para quem chega por uma encontrar as outras. */
export async function RodapeLegal() {
  const d = (await obterDicionario()).legal;
  return (
    <nav aria-label={d.paginas} className="mt-12 flex flex-wrap gap-x-4 gap-y-2 border-t border-linha pt-6 text-sm">
      <Link href="/" className="font-bold text-primaria hover:underline">{d.inicio}</Link>
      <Link href="/privacidade" className="font-bold text-primaria hover:underline">{d.privacidade}</Link>
      <Link href="/termos" className="font-bold text-primaria hover:underline">{d.termos}</Link>
      <Link href="/sugestoes" className="font-bold text-primaria hover:underline">{d.sugestoes}</Link>
    </nav>
  );
}
