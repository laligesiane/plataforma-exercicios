import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BotaoExcluir } from "@/components/BotaoExcluir";
import { Cabecalho } from "@/components/Cabecalho";
import { EditorResumo } from "@/components/EditorResumo";
import { ExportarPdf } from "@/components/ExportarPdf";
import { obterDicionario } from "@/i18n/servidor";
import { ehUuid } from "@/lib/atividades/modelo";
import { documentoTemConteudo } from "@/lib/documento";
import { validarMapa } from "@/lib/mapas";
import { exigirPapel } from "@/lib/perfil";
import { camposResumo, documentoDoResumo, type Resumo } from "@/lib/resumos";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import { apagarResumoPessoal, salvarResumoPessoal } from "../../actions";
import { EnviarParaTurma } from "./EnviarParaTurma";

export async function generateMetadata(): Promise<Metadata> {
  const d = await obterDicionario();
  return { title: `${d.professor.editarResumo} · Repasa` };
}

/** Editar um resumo sem turma do professor, apagar, ou enviar para uma turma. */
export default async function EditarResumoSemTurma({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await exigirPapel("professor");
  if (!ehUuid(id)) notFound();
  const supabase = await criarClienteServidor();
  const [{ data }, { data: turmas }] = await Promise.all([
    supabase.from("resumo").select(camposResumo).eq("id", id).not("materia_id", "is", null).maybeSingle(),
    supabase.from("turma").select("id, nome").order("criada_em"),
  ]);
  if (!data) notFound();
  const d = await obterDicionario();
  const t = d.professor;
  const resumo = { ...data, mapa: validarMapa(data.mapa) ?? { centro: "", ramos: [] } } as Resumo;

  return (
    <>
      <Cabecalho />
      <main className="mx-auto w-full max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <Link href="/professor/resumos" className="text-sm font-bold text-primaria hover:underline">
            ← {d.menu.resumos}
          </Link>
          <ExportarPdf
            id={resumo.id}
            temTexto={documentoTemConteudo(documentoDoResumo(resumo))}
            temMapa={!!(resumo.mapa.centro || resumo.mapa.ramos.length)}
          />
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight">{t.editarResumo}</h1>
        <p className="mt-2 mb-6 text-tinta-suave">{t.semTurmaTexto}</p>

        {(turmas ?? []).length > 0 && (
          <section className="mb-8 rounded-2xl bg-primaria-suave p-5">
            <EnviarParaTurma id={resumo.id} turmas={(turmas ?? []).map((x) => ({ id: x.id as string, nome: x.nome as string }))} />
          </section>
        )}

        <EditorResumo salvar={salvarResumoPessoal} ocultos={{}} resumo={resumo} />
        <BotaoExcluir
          acao={apagarResumoPessoal}
          campos={{ id: resumo.id }}
          rotulo={t.excluirResumoBotao}
          pergunta={t.excluirResumoPergunta}
          className="mt-8 border-t border-linha pt-6"
        />
      </main>
    </>
  );
}
