import type { Metadata } from "next";
import Link from "next/link";
import { Cabecalho } from "@/components/Cabecalho";
import { EditorResumo } from "@/components/EditorResumo";
import { obterDicionario } from "@/i18n/servidor";
import { exigirPapel } from "@/lib/perfil";
import { iaConfigurada } from "@/lib/pratica/gerar";
import { salvarResumoPessoal } from "../../actions";

/** Gerar o resumo com IA pode levar até um minuto. */
export const maxDuration = 120;

export async function generateMetadata(): Promise<Metadata> {
  const d = await obterDicionario();
  return { title: `${d.professor.novoResumoSemTurma} · Repasa` };
}

/** Resumo do professor sem turma: fica só com ele, e depois pode ir para uma turma. */
export default async function NovoResumoSemTurma() {
  await exigirPapel("professor");
  const d = await obterDicionario();
  const t = d.professor;

  return (
    <>
      <Cabecalho />
      <main className="mx-auto w-full max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <Link href="/professor/resumos" className="text-sm font-bold text-primaria hover:underline">
          ← {d.menu.resumos}
        </Link>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight">{t.novoResumoSemTurma}</h1>
        <p className="mt-2 mb-6 text-tinta-suave">{t.semTurmaTexto}</p>
        <EditorResumo salvar={salvarResumoPessoal} ocultos={{}} comIa={iaConfigurada()} />
      </main>
    </>
  );
}
