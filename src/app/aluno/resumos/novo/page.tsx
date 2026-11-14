import type { Metadata } from "next";
import Link from "next/link";
import { Cabecalho } from "@/components/Cabecalho";
import { EditorResumo } from "@/components/EditorResumo";
import { obterDicionario } from "@/i18n/servidor";
import { exigirPapel } from "@/lib/perfil";
import { NOMES_MATERIA_PESSOAL } from "@/lib/resumos-pessoais";
import { iaConfigurada } from "@/lib/pratica/gerar";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import { salvarResumoAluno } from "../../materias/actions";

/** Gerar o resumo com IA pode levar até um minuto. */
export const maxDuration = 120;

export async function generateMetadata(): Promise<Metadata> {
  const d = await obterDicionario();
  return { title: `${d.resumo.novoResumo} · Repasa` };
}

/**
 * Resumo novo sem precisar criar curso nem matéria antes. Dá para escolher uma matéria que já existe;
 * sem escolher, ele vai para "Meus resumos" (criada sozinha no primeiro resumo).
 */
export default async function NovoResumoSolto() {
  await exigirPapel("aluno");
  const d = await obterDicionario();
  const tx = d.resumo;
  const supabase = await criarClienteServidor();
  const { data: materias } = await supabase.from("materia").select("id, nome").order("nome");

  return (
    <>
      <Cabecalho />
      <main className="mx-auto w-full max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <Link href="/aluno/cursos" className="text-sm font-bold text-primaria hover:underline">
          ← {d.cursos.titulo}
        </Link>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight">{tx.novoResumo}</h1>
        <p className="mt-2 mb-6 text-tinta-suave">{tx.novoResumoSoltoTexto}</p>
        <EditorResumo
          salvar={salvarResumoAluno}
          ocultos={{}}
          comIa={iaConfigurada()}
          destino={{
            nome: "materia_id",
            rotulo: tx.materia,
            vazio: tx.semMateria,
            opcoes: (materias ?? [])
              .filter((m) => !NOMES_MATERIA_PESSOAL.includes(m.nome as string))
              .map((m) => ({ id: m.id as string, rotulo: m.nome as string })),
          }}
        />
      </main>
    </>
  );
}
