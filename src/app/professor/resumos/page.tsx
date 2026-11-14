import type { Metadata } from "next";
import Link from "next/link";
import { Icone } from "@/components/jogos/Icones";
import { Cabecalho } from "@/components/Cabecalho";
import { botaoPrimario, campo } from "@/components/ui/estilos";
import { fmt, LANG_HTML } from "@/i18n/config";
import { obterDicionario, obterIdioma } from "@/i18n/servidor";
import { exigirPapel } from "@/lib/perfil";
import { camposResumo, tituloResumo, type Resumo } from "@/lib/resumos";
import { criarClienteServidor } from "@/lib/supabase/servidor";

export async function generateMetadata(): Promise<Metadata> {
  const d = await obterDicionario();
  return { title: `${d.menu.resumos} · Repasa` };
}

/** Aba "Resumos" do professor: todos os resumos e mapas das turmas dele, e o atalho para criar um novo. */
export default async function ResumosProfessor() {
  await exigirPapel("professor");
  const [d, idioma] = await Promise.all([obterDicionario(), obterIdioma()]);
  const t = d.professor;
  const supabase = await criarClienteServidor();
  const { data: turmasDb } = await supabase.from("turma").select("id, nome").order("criada_em");
  const turmas = turmasDb ?? [];
  const ids = turmas.map((x) => x.id as string);
  const [{ data: resumosDb }, { data: soltosDb }] = await Promise.all([
    ids.length
      ? supabase.from("resumo").select(camposResumo).in("turma_id", ids).order("atualizado_em", { ascending: false })
      : Promise.resolve({ data: [] }),
    // Resumos sem turma: só o próprio professor vê (as regras do banco já filtram pelo autor).
    supabase.from("resumo").select(camposResumo).not("materia_id", "is", null).order("atualizado_em", { ascending: false }),
  ]);
  const resumos = (resumosDb ?? []) as Resumo[];
  const soltos = (soltosDb ?? []) as Resumo[];
  const nomeTurma = new Map(turmas.map((x) => [x.id as string, x.nome as string]));
  const formatoData = new Intl.DateTimeFormat(LANG_HTML[idioma], { day: "numeric", month: "short" });

  return (
    <>
      <Cabecalho />
      <main className="mx-auto w-full max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight">{t.resumosPagina}</h1>
        <p className="mt-2 text-tinta-suave">{t.resumosPaginaTexto}</p>

        <section className="mt-6 rounded-2xl bg-primaria-suave p-5">
          {turmas.length > 0 ? (
            <form action="/professor/resumos/novo" className="flex flex-wrap items-end gap-3">
              <div className="min-w-56 flex-1">
                <label htmlFor="turma" className="mb-1.5 block text-sm font-bold">
                  {t.novoResumoPara}
                </label>
                <select
                  id="turma"
                  name="turma"
                  defaultValue={turmas.length === 1 ? (turmas[0].id as string) : ""}
                  required
                  className={`${campo} bg-fundo`}
                >
                  <option value="" disabled>
                    {t.escolha}
                  </option>
                  {turmas.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.nome}
                    </option>
                  ))}
                  <option value="sem-turma">{t.semTurmaSoVoce}</option>
                </select>
              </div>
              <button type="submit" className={botaoPrimario}>
                {t.criarResumo}
              </button>
              <p className="w-full text-sm text-tinta-suave">
                {t.semTurmaTexto}{" "}
                <Link href="/professor/resumos/pessoal/novo" className="font-bold text-primaria hover:underline">
                  {t.escreverResumo}
                </Link>
              </p>
            </form>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm">
                {t.semTurmaTexto}{" "}
                <Link href="/professor" className="font-bold text-primaria hover:underline">
                  {t.criarTurma}
                </Link>
              </p>
              <Link href="/professor/resumos/pessoal/novo" className={botaoPrimario}>
                {t.escreverResumo}
              </Link>
            </div>
          )}
        </section>

        {soltos.length > 0 && (
          <section className="mt-6" aria-labelledby="resumos-sem-turma">
            <h2 id="resumos-sem-turma" className="text-lg font-bold">
              {t.resumosSemTurma}
            </h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {soltos.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/professor/resumos/pessoal/${r.id}`}
                    className="flex h-full flex-col rounded-2xl border border-linha p-5 transition-colors hover:border-primaria"
                  >
                    <span className="font-bold">{tituloResumo(r)}</span>
                    <span className="mt-1 text-sm text-tinta-suave">{formatoData.format(new Date(r.atualizado_em))}</span>
                    <span className="mt-3 flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-suave px-2.5 py-0.5 text-xs font-bold text-tinta-suave">
                        <Icone nome="cadeado" className="size-3.5" />
                        {t.soVoce}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {resumos.length > 0 && <h2 className="mt-8 text-lg font-bold">{t.resumosDasTurmas}</h2>}
          </section>
        )}

        {resumos.length > 0 ? (
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {resumos.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/professor/turmas/${r.turma_id}/resumos/${r.id}`}
                  className="flex h-full flex-col rounded-2xl border border-linha p-5 transition-colors hover:border-primaria"
                >
                  <span className="font-bold">{tituloResumo(r)}</span>
                  <span className="mt-1 text-sm text-tinta-suave">
                    {fmt(t.turmaDoResumo, { turma: nomeTurma.get(r.turma_id) ?? "" })} · {formatoData.format(new Date(r.atualizado_em))}
                  </span>
                  <span className="mt-3 flex flex-wrap gap-2">
                    {r.publicado === false ? (
                      <span className="rounded-full bg-suave px-2.5 py-0.5 text-xs font-bold text-tinta-suave">{t.rascunho}</span>
                    ) : r.publico ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primaria-suave px-2.5 py-0.5 text-xs font-bold text-primaria">
                        <Icone nome="globo" className="size-3.5" />
                        {t.publico}
                      </span>
                    ) : (
                      <span className="rounded-full bg-suave px-2.5 py-0.5 text-xs font-bold text-tinta-suave">{t.publicada}</span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          turmas.length > 0 && soltos.length === 0 && <p className="mt-6 text-sm text-tinta-suave">{t.nenhumResumo}</p>
        )}
      </main>
    </>
  );
}
