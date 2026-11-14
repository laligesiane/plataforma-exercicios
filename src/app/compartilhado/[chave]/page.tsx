import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Cabecalho } from "@/components/Cabecalho";
import { VerResumo } from "@/components/VerResumo";
import { ListaJogos } from "@/components/jogos/ListaJogos";
import { fmt } from "@/i18n/config";
import { obterDicionario } from "@/i18n/servidor";
import { idiomaNaMateria } from "@/lib/idiomas";
import { obterPerfil, paginaInicial } from "@/lib/perfil";
import { cartoesCompartilhados } from "../dados";
import { SalvarCopia } from "./SalvarCopia";

type Params = { params: Promise<{ chave: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const dados = await cartoesCompartilhados((await params).chave);
  // Link de compartilhar nunca entra no Google.
  return { title: dados ? `${dados.titulo} · Repasa` : "Repasa", robots: { index: false, follow: false } };
}

/**
 * Resumo que um aluno compartilhou por link. Quem abre precisa entrar na Repasa (aluno ou professor):
 * vê o resumo, joga os jogos dele e pode salvar uma cópia.
 */
export default async function ResumoCompartilhado({ params }: Params) {
  const { chave } = await params;
  const perfil = await obterPerfil();
  if (!perfil) redirect(`/entrar?proximo=${encodeURIComponent(`/compartilhado/${chave}`)}`);
  const [d, dados] = await Promise.all([obterDicionario(), cartoesCompartilhados(chave)]);
  const tx = d.compartilhar;

  if (!dados) {
    return (
      <>
        <Cabecalho />
        <main className="mx-auto w-full max-w-xl px-4 pt-16 pb-16 text-center">
          <h1 className="text-2xl font-extrabold tracking-tight">{tx.linkInvalido}</h1>
          <p className="mt-2 text-tinta-suave">{tx.linkInvalidoTexto}</p>
          <Link href={paginaInicial(perfil.papel)} className="mt-6 inline-block font-bold text-primaria hover:underline">
            {tx.irInicio}
          </Link>
        </main>
      </>
    );
  }

  const { resumo, cartoes } = dados;
  const ehDono = resumo.sou_autor;
  const nome = resumo.autor_nome?.trim();

  return (
    <>
      <Cabecalho />
      <main className="mx-auto w-full max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <p className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-suave px-3.5 py-2.5 text-sm">
          <span>{ehDono ? tx.seuLink : nome ? fmt(tx.compartilhadoPor, { nome }) : tx.compartilhadoPorAlguem}</span>
          {ehDono && (
            <Link href={`/aluno/resumos/${resumo.id}`} className="font-bold text-primaria hover:underline">
              {tx.abrirMeu}
            </Link>
          )}
        </p>

        <VerResumo
          resumo={resumo}
          subtitulo={resumo.materia_nome ?? undefined}
          idiomaDoCurso={resumo.materia_nome ? idiomaNaMateria(resumo.materia_nome) : null}
        />

        <section className="esconder-no-foco mt-10" aria-labelledby="jogar-compartilhado">
          <h2 id="jogar-compartilhado" className="mb-3 text-lg font-bold">
            {tx.jogarTitulo}
          </h2>
          <ListaJogos cartoes={cartoes} base={`/compartilhado/${chave}/jogar`} />
        </section>

        {!ehDono && (
          <section className="esconder-no-foco mt-8 rounded-2xl bg-primaria-suave p-5 sm:p-6">
            <h2 className="sr-only">{tx.salvarCopia}</h2>
            <SalvarCopia chave={chave} />
          </section>
        )}
      </main>
    </>
  );
}
