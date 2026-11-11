import { LANG_HTML, fmt } from "@/i18n/config";
import { obterDicionario, obterIdioma } from "@/i18n/servidor";
import Link from "next/link";
import { Icone } from "@/components/jogos/Icones";
import { notFound } from "next/navigation";
import { Cabecalho } from "@/components/Cabecalho";
import { Abas } from "@/components/ui/Abas";
import { etiquetasDaAtividade, niveis } from "@/lib/atividades/modelo";
import { descreverTurma } from "@/lib/turmas";
import { chegouAoLimite, limite } from "@/lib/limites";
import { exigirPapel } from "@/lib/perfil";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import { CartaoAula } from "@/components/CartaoAula";
import { HorariosTurma } from "@/components/HorariosTurma";
import { camposResumo, tituloResumo, type Resumo } from "@/lib/resumos";
import { BotaoExcluir } from "@/components/BotaoExcluir";
import { apagarResumo } from "./resumos/actions";
import { camposAula, formatarData, hojeNoFuso, tituloAula, ultimaAula, type Aula } from "@/lib/aulas";
import { removerHorario } from "../../actions";
import { apagarAula } from "./actions-aulas";
import { FormularioAula } from "./FormularioAula";
import { botaoIcone, botaoSecundario, caixaMarcar, campo } from "@/components/ui/estilos";
import { alternarTrilha, moverNaTrilha } from "./actions-trilha";
import { salvarNivelTurma } from "./actions-nivel";
import { CodigoTurma } from "./CodigoTurma";
import { FormularioConvite } from "./FormularioConvite";
import { FormularioHorario } from "./FormularioHorario";
import { PedidosAula, type PedidoDaTurma } from "./PedidosAula";
import { ImportarCalendario } from "@/components/ImportarCalendario";
import { camposDataTurma, datasPelaFrente, quandoTexto, type DataTurma } from "@/lib/importar-calendario";
import { apagarDataTurma, importarDatasTurma } from "./actions-calendario";

type Aluno = { id: string; nome: string | null; email: string };

const ABAS = ["atividades", "resumos", "aulas", "alunos"] as const;
type AbaTurma = (typeof ABAS)[number];

export default async function PaginaTurma({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ aba?: string }> }) {
  const [{ id }, { aba: abaPedida }] = await Promise.all([params, searchParams]);
  // Uma aba por vez: antes era uma página só, muito comprida, com Alunos lá no fim.
  const aba: AbaTurma = (ABAS as readonly string[]).includes(abaPedida ?? "") ? (abaPedida as AbaTurma) : "atividades";
  const perfil = await exigirPapel("professor");
  const [d, idioma] = await Promise.all([obterDicionario(), obterIdioma()]);
  const t = d.professor;
  const locale = LANG_HTML[idioma];
  const supabase = await criarClienteServidor();

  const [
    { data: turma },
    { data: plano },
    { data: atribuicoes },
    { data: horarios },
    { data: aulasDb },
    { data: resumosDb },
    { data: pedidosDb },
    { data: datasDb },
  ] = await Promise.all([
    supabase
      .from("turma")
      .select("id, nome, codigo, trilha, materia, idioma_ensinado, idioma_instrucao, nivel, turma_aluno(perfil(id, nome, email))")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("plano").select("max_alunos_por_turma").eq("id", perfil.plano_id).single(),
    supabase.from("atividade_turma").select("ordem, atividade(id, titulo, nivel, categoria, materia, publicada)").eq("turma_id", id).order("ordem"),
    supabase.from("turma_horario").select("id, dia_semana, hora_inicio, duracao_min, fuso").eq("turma_id", id),
    supabase.from("aula").select(camposAula).eq("turma_id", id).order("data", { ascending: false }),
    supabase.from("resumo").select(camposResumo).eq("turma_id", id).order("atualizado_em", { ascending: false }),
    supabase
      .from("pedido_aula")
      .select("id, data, hora, mensagem, perfil(nome, email)")
      .eq("turma_id", id)
      .eq("status", "pendente")
      .order("data"),
    supabase.from("data_turma").select(camposDataTurma).eq("turma_id", id).order("data"),
  ]);
  if (!turma) notFound();

  // Relação muitos-para-um: o Supabase devolve um objeto, mas sem tipos gerados o cliente a tipa como lista.
  const alunos = turma.turma_aluno.flatMap((m) => (m.perfil ? [m.perfil as unknown as Aluno] : []));
  const atividades = (atribuicoes ?? []).flatMap((a) =>
    a.atividade ? [a.atividade as unknown as { id: string; titulo: string; nivel: string; categoria: string; materia: string; publicada: boolean }] : [],
  );
  const limiteAlunos = limite(plano?.max_alunos_por_turma);
  const cheia = chegouAoLimite(alunos.length, plano?.max_alunos_por_turma);
  const aulas = (aulasDb ?? []) as Aula[];
  const hoje = hojeNoFuso();
  const ultima = ultimaAula(aulas, hoje);
  const resumos = (resumosDb ?? []) as Resumo[];
  const datasTurma = (datasDb ?? []) as DataTurma[];
  const proximasDatas = datasPelaFrente(datasTurma, hoje);
  const resumosDaAula = (aulaId: string) =>
    resumos
      .filter((r) => r.aula_id === aulaId)
      .map((r) => ({ id: r.id, titulo: tituloResumo(r), href: `/professor/turmas/${id}/resumos/${r.id}` }));

  const base = `/professor/turmas/${id}`;
  const abas = [
    { valor: "atividades", rotulo: t.abaAtividades, href: base, contador: atividades.length },
    { valor: "resumos", rotulo: t.abaResumos, href: `${base}?aba=resumos`, contador: resumos.length },
    { valor: "aulas", rotulo: t.abaAulas, href: `${base}?aba=aulas`, contador: aulas.length },
    { valor: "alunos", rotulo: t.abaAlunos, href: `${base}?aba=alunos`, contador: alunos.length },
  ];

  return (
    <>
      <Cabecalho />
      <main className="mx-auto w-full max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <Link href="/professor" className="text-sm font-bold text-primaria hover:underline">
          ← {t.minhasTurmas}
        </Link>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight">{turma.nome}</h1>
        <p className="mt-2 text-tinta-suave">
          {descreverTurma(turma, d.linguas, idioma)}
        </p>
        {turma.idioma_ensinado && (
          <form action={salvarNivelTurma} className="mt-3 flex flex-wrap items-center gap-2">
            <input type="hidden" name="turma_id" value={turma.id} />
            <label htmlFor="nivel-turma" className="text-sm font-bold">
              {t.nivel}
            </label>
            <select id="nivel-turma" name="nivel" defaultValue={turma.nivel ?? ""} className={`${campo} w-auto py-1.5`}>
              <option value="">{t.nivelNaoInformar}</option>
              {niveis.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <button type="submit" className={`${botaoSecundario} px-4 py-1.5 text-sm`}>
              {t.salvarNivel}
            </button>
          </form>
        )}

        {/* Acompanhamento e aula ao vivo lado a lado: são atalhos, não precisam de duas faixas inteiras. */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Link
            href={`/professor/turmas/${turma.id}/acompanhamento`}
            className="flex h-full items-center justify-between gap-4 rounded-2xl border-2 border-primaria p-4 transition-colors hover:bg-primaria-suave"
          >
            <span>
              <span className="block font-extrabold">{t.acompanhamento}</span>
              <span className="hidden text-sm text-tinta-suave sm:block">{t.acompanhamentoTexto}</span>
            </span>
            <span aria-hidden className="shrink-0 text-xl font-bold text-primaria">→</span>
          </Link>
          <Link
            href={`/professor/turmas/${turma.id}/ao-vivo`}
            className="flex h-full items-center justify-between gap-4 rounded-2xl border border-linha p-4 transition-colors hover:border-primaria"
          >
            <span>
              <span className="block font-extrabold">{t.aoVivo}</span>
              <span className="hidden text-sm text-tinta-suave sm:block">{t.aoVivoTexto}</span>
            </span>
            <span aria-hidden className="shrink-0 text-xl font-bold text-primaria">→</span>
          </Link>
        </div>

        <PedidosAula pedidos={(pedidosDb ?? []) as unknown as PedidoDaTurma[]} turmaId={turma.id} />

        <Abas abas={abas} atual={aba} rotulo={turma.nome} />

        {aba === "atividades" && (
          <>
            <section className="mt-5 rounded-2xl border border-linha p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg font-bold">{t.atividadesTurma}</h2>
                <Link href="/professor/atividades" className="text-sm font-bold text-primaria hover:underline">
                  {t.todasAtividades}
                </Link>
              </div>
              {atividades.length > 1 && (
                <form action={alternarTrilha} className="mt-3">
                  <input type="hidden" name="turma_id" value={turma.id} />
                  <label className="flex items-start gap-2.5 rounded-xl bg-suave px-3.5 py-3 text-sm">
                    <input type="checkbox" name="trilha" defaultChecked={turma.trilha} className={`${caixaMarcar} mt-0.5`} />
                    <span>
                      <strong className="font-bold">{t.trilha}</strong>{" "}
                      <span className="text-tinta-suave">{t.trilhaTexto}</span>
                    </span>
                  </label>
                  <button type="submit" className="mt-2 text-sm font-bold text-primaria hover:underline">
                    {t.salvar}
                  </button>
                </form>
              )}
              {atividades.length > 0 ? (
                <ol className="mt-3 divide-y divide-linha">
                  {atividades.map((a, i) => (
                    <li key={a.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
                      <span className="flex min-w-0 items-baseline gap-2">
                        <span className="text-sm font-bold text-tinta-suave tabular-nums">{i + 1}.</span>
                        <Link href={`/professor/atividades/${a.id}`} className="font-semibold hover:text-primaria">
                          {a.titulo}
                        </Link>
                      </span>
                      <span className="flex items-center gap-2 text-sm text-tinta-suave">
                        {etiquetasDaAtividade(a, d.rotulos, d.linguas.nomes)[0]} · {a.publicada ? t.publicada : t.rascunho}
                        {atividades.length > 1 &&
                          (["subir", "descer"] as const).map((direcao) => (
                            <form key={direcao} action={moverNaTrilha}>
                              <input type="hidden" name="turma_id" value={turma.id} />
                              <input type="hidden" name="atividade_id" value={a.id} />
                              <input type="hidden" name="direcao" value={direcao} />
                              <button
                                type="submit"
                                disabled={direcao === "subir" ? i === 0 : i === atividades.length - 1}
                                aria-label={fmt(direcao === "subir" ? t.subir : t.descer, { titulo: a.titulo })}
                                className={botaoIcone}
                              >
                                {direcao === "subir" ? "↑" : "↓"}
                              </button>
                            </form>
                          ))}
                      </span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-2 text-sm text-tinta-suave">
                  {t.semAtividades}
                </p>
              )}
            </section>
          </>
        )}

        {aba === "resumos" && (
          <>
            <section className="mt-5 rounded-2xl border border-linha p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg font-bold">{t.resumosMapas}</h2>
                <Link
                  href={`/professor/turmas/${turma.id}/resumos/novo`}
                  className="text-sm font-bold text-primaria hover:underline"
                >
                  {t.novoResumo}
                </Link>
              </div>
              {resumos.length > 0 ? (
                <ul className="mt-3 divide-y divide-linha">
                  {resumos.map((r) => {
                    const aula = aulas.find((a) => a.id === r.aula_id);
                    return (
                      <li key={r.id} className="flex flex-wrap items-baseline justify-between gap-x-4 py-3">
                        <span className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/professor/turmas/${turma.id}/resumos/${r.id}`}
                            className="font-semibold hover:text-primaria"
                          >
                            {tituloResumo(r)}
                          </Link>
                          {r.publicado === false && (
                            <span className="rounded-full bg-suave px-2.5 py-0.5 text-xs font-bold text-tinta-suave">{t.rascunho}</span>
                          )}
                          {r.publicado !== false && r.publico && (
                            <Link
                              href={`/resumos/${r.id}`}
                              title={t.publicoTitulo}
                              className="inline-flex items-center gap-1 rounded-full bg-primaria-suave px-2.5 py-0.5 text-xs font-bold text-primaria hover:underline"
                            >
                              <Icone nome="globo" className="size-3.5" />
                              {t.publico}
                            </Link>
                          )}
                        </span>
                        <span className="flex items-baseline gap-4 text-sm text-tinta-suave">
                          {aula ? tituloAula(aula, d.datas, locale) : d.editorResumo.semAula}
                          <BotaoExcluir
                            acao={apagarResumo}
                            campos={{ id: r.id, turma_id: turma.id }}
                            pergunta={fmt(t.excluirResumo, { titulo: tituloResumo(r) })}
                            discreto
                          />
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-tinta-suave">
                  {t.semResumos}
                </p>
              )}
            </section>
          </>
        )}

        {aba === "aulas" && (
          <>
            <section className="mt-5 rounded-2xl border border-linha p-5 sm:p-6">
              <h2 className="text-lg font-bold">{t.aulas}</h2>
              <p className="mt-1 mb-4 text-sm text-tinta-suave">
                {t.aulasTexto}
              </p>
              {ultima && (
                <div className="mb-5">
                  <CartaoAula aula={ultima} destaque={t.ultimaAula} resumos={resumosDaAula(ultima.id)} />
                </div>
              )}
              <details className="rounded-xl bg-suave p-4" open={aulas.length === 0}>
                <summary className="cursor-pointer font-bold text-primaria">{t.registrarAula}</summary>
                <div className="mt-4">
                  <FormularioAula turmaId={turma.id} hoje={hoje} />
                </div>
              </details>
              {aulas.length > 0 && (
                <ul className="mt-4 divide-y divide-linha">
                  {aulas.map((a) => (
                    <li key={a.id} className="py-3">
                      <details>
                        <summary className="flex cursor-pointer flex-wrap items-baseline justify-between gap-x-4">
                          <span className="font-semibold">{tituloAula(a, d.datas, locale)}</span>
                          <span className="text-sm text-tinta-suave">{formatarData(a.data, locale)}</span>
                        </summary>
                        <div className="mt-3 space-y-3">
                          <CartaoAula aula={a} resumos={resumosDaAula(a.id)} />
                          <Link
                            href={`/professor/turmas/${turma.id}/resumos/novo?aula=${a.id}`}
                            className="inline-block text-sm font-bold text-primaria hover:underline"
                          >
                            {t.resumoDaAula}
                          </Link>
                          <details className="rounded-xl bg-suave p-4">
                            <summary className="cursor-pointer text-sm font-bold text-tinta-suave hover:text-tinta">
                              {t.editar}
                            </summary>
                            <div className="mt-4">
                              <FormularioAula
                                key={`${a.id}-${a.data}-${a.titulo}-${a.resumo.length}`}
                                turmaId={turma.id}
                                hoje={hoje}
                                aula={a}
                              />
                            </div>
                          </details>
                          <form action={apagarAula}>
                            <input type="hidden" name="id" value={a.id} />
                            <input type="hidden" name="turma_id" value={turma.id} />
                            <button type="submit" className="text-sm font-bold text-tinta-suave hover:text-erro">
                              {t.apagarAula}
                            </button>
                          </form>
                        </div>
                      </details>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section className="mt-6 rounded-2xl border border-linha p-5 sm:p-6">
              <h2 className="text-lg font-bold">{t.horarios}</h2>
              <p className="mt-1 mb-4 text-sm text-tinta-suave">
                {t.horariosTexto}
              </p>
              <div className="space-y-5">
                <HorariosTurma
                  horarios={horarios ?? []}
                  nomeTurma={turma.nome}
                  acaoRemover={removerHorario}
                  turmaId={turma.id}
                  editar={(h) => (
                    <FormularioHorario
                      key={`${h.id}-${h.dia_semana}-${h.hora_inicio}-${h.duracao_min}`}
                      turmaId={turma.id}
                      horario={h}
                    />
                  )}
                />
                <FormularioHorario turmaId={turma.id} />
              </div>
            </section>
            <section className="mt-6 rounded-2xl border border-linha p-5 sm:p-6">
              <h2 className="text-lg font-bold">{t.calendario}</h2>
              <p className="mt-1 mb-4 text-sm text-tinta-suave">
                {t.calendarioTexto}
              </p>
              {proximasDatas.length > 0 && (
                <ul className="mb-4 divide-y divide-linha rounded-xl border border-linha">
                  {proximasDatas.map((dt) => (
                    <li key={dt.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
                      <span>
                        <span className="block font-semibold">{dt.titulo}</span>
                        <span className="text-sm text-tinta-suave">
                          {d.importarCal.tiposCurtos[dt.tipo]} · {quandoTexto(dt, d.importarCal)}
                        </span>
                      </span>
                      <BotaoExcluir
                        acao={apagarDataTurma}
                        campos={{ id: dt.id, turma_id: turma.id }}
                        rotulo={t.apagar}
                        pergunta={fmt(t.apagarData, { titulo: dt.titulo })}
                        discreto
                      />
                    </li>
                  ))}
                </ul>
              )}
              <details className="rounded-xl bg-suave p-4" open={datasTurma.length === 0}>
                <summary className="cursor-pointer font-bold text-primaria">{t.importarCalendario}</summary>
                <div className="mt-4">
                  <ImportarCalendario
                    hoje={hoje}
                    existentes={datasTurma}
                    salvar={importarDatasTurma.bind(null, turma.id)}
                    ondeSalva={d.importarCal.naTurma}
                  />
                </div>
              </details>
            </section>
          </>
        )}

        {aba === "alunos" && (
          <>
            <section className="mt-5 rounded-2xl border border-linha p-5 sm:p-6">
              <h2 className="text-lg font-bold">
                {t.alunosTitulo}{" "}
                <span className="font-semibold text-tinta-suave tabular-nums">
                  ({limiteAlunos != null ? fmt(t.deN, { n: alunos.length, total: limiteAlunos }) : alunos.length})
                </span>
              </h2>
              {alunos.length > 0 ? (
                <ul className="mt-3 divide-y divide-linha">
                  {alunos.map((aluno) => (
                    <li key={aluno.id} className="flex flex-wrap items-baseline justify-between gap-x-4 py-3">
                      <span className="font-semibold">{aluno.nome ?? t.semNome}</span>
                      <span className="min-w-0 text-sm break-all text-tinta-suave">{aluno.email}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-tinta-suave">{t.semAlunos}</p>
              )}
            </section>
            <section className="mt-6 rounded-2xl border border-linha p-5 sm:p-6">
              <h2 className="mb-4 text-lg font-bold">{t.entrarCodigo}</h2>
              {cheia ? (
                <p className="rounded-xl bg-suave px-3.5 py-2.5 text-sm text-tinta-suave">
                  {fmt(t.limiteAlunos, { n: limiteAlunos ?? "" })}
                </p>
              ) : (
                <CodigoTurma turmaId={turma.id} codigo={turma.codigo} />
              )}
            </section>
            <section className="mt-6 rounded-2xl border border-linha p-5 sm:p-6">
              <h2 className="mb-4 text-lg font-bold">{t.convidarEmail}</h2>
              {cheia ? (
                <p className="rounded-xl bg-suave px-3.5 py-2.5 text-sm text-tinta-suave">
                  {fmt(t.limiteAlunos, { n: limiteAlunos ?? "" })}
                </p>
              ) : (
                <FormularioConvite turmaId={turma.id} />
              )}
            </section>
          </>
        )}
      </main>
    </>
  );
}
