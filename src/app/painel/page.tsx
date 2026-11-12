import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Cabecalho } from "@/components/Cabecalho";
import { cadastrosPorDia, podeVerPainel } from "@/lib/painel/acesso";
import {
  contarPor,
  descricaoTurma,
  materiaDaAtividade,
  nomeEmbutido,
  resumoAtividades,
  resumoTurmas,
  situacaoAtividade,
  total,
  type LinhaAtividade,
  type LinhaTurma,
} from "@/lib/painel/detalhes";
import { criarClienteAdmin } from "@/lib/supabase/admin";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import { supabaseConfigurado } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Painel · Repasa", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const DIA = 86_400_000;
const DIAS_GRAFICO = 30;
const RECENTES = 15;
const LIMITE_LINHAS = 5000;

const CAMPOS_TURMA =
  "id, professor_id, nome, materia, idioma_ensinado, idioma_instrucao, criada_em, professor:perfil!professor_id(nome), turma_aluno(count), atividade_turma(count)";

/** Todas as turmas com professor e contagens. Se a coluna nivel (SQL 0044) ainda não existir, busca sem ela. */
async function buscarTurmas(admin: Admin): Promise<LinhaTurma[]> {
  const comNivel = await admin.from("turma").select(`${CAMPOS_TURMA}, nivel`).order("criada_em", { ascending: false }).limit(LIMITE_LINHAS);
  if (!comNivel.error) return (comNivel.data ?? []) as unknown as LinhaTurma[];
  const semNivel = await admin.from("turma").select(CAMPOS_TURMA).order("criada_em", { ascending: false }).limit(LIMITE_LINHAS);
  if (semNivel.error) console.error("painel: erro ao buscar turmas", comNivel.error, semNivel.error);
  return (semNivel.data ?? []) as unknown as LinhaTurma[];
}

async function buscarAtividades(admin: Admin): Promise<LinhaAtividade[]> {
  const { data, error } = await admin
    .from("atividade")
    .select(
      "id, titulo, materia, idioma_ensinado, publicada, publica, prazo, criada_em, professor:perfil!professor_id(nome), exercicio(count), atividade_turma(count)",
    )
    .order("criada_em", { ascending: false })
    .limit(LIMITE_LINHAS);
  if (error) console.error("painel: erro ao buscar atividades", error);
  return (data ?? []) as unknown as LinhaAtividade[];
}

function dataCurta(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" });
}

function plural(n: number, um: string, varios: string) {
  return `${n.toLocaleString("pt-BR")} ${n === 1 ? um : varios}`;
}

type Admin = ReturnType<typeof criarClienteAdmin>;

/** Quantas linhas a tabela tem (com filtro opcional). null se a tabela não existir ou der erro. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Filtro = (q: any) => any;

async function contar(admin: Admin, tabela: string, filtro?: Filtro): Promise<number | null> {
  let q = admin.from(tabela).select("*", { count: "exact", head: true });
  if (filtro) q = filtro(q);
  const { count, error } = await q;
  return error ? null : (count ?? 0);
}

function numero(n: number | null) {
  return n == null ? "—" : n.toLocaleString("pt-BR");
}

const traco = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const icones: Record<string, ReactNode> = {
  pessoas: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5" />
    </>
  ),
  professor: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4M7 9h6M7 12h4" />
    </>
  ),
  aluno: (
    <>
      <path d="M2 9l10-5 10 5-10 5z" />
      <path d="M6 11v5c3 2.5 9 2.5 12 0v-5" />
    </>
  ),
  novo: (
    <>
      <circle cx="10" cy="8" r="3.5" />
      <path d="M3.5 20a6.5 6.5 0 0 1 11-4.7M19 14v6M16 17h6" />
    </>
  ),
  turma: (
    <>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
    </>
  ),
  curso: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
      <path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" />
    </>
  ),
  materia: (
    <>
      <path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z" />
    </>
  ),
  atividade: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M9 8h6M9 12h6M9 16h3" />
    </>
  ),
  resumo: (
    <>
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M14 3v5h5M9 13h7M9 17h5" />
    </>
  ),
  prazo: (
    <>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l2.5 2.5M9 2.5h6" />
    </>
  ),
  envio: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.5 2.8 2.8L16.5 9.5" />
    </>
  ),
};

function Icone({ nome, pequeno }: { nome: string; pequeno?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`${pequeno ? "size-4" : "size-5"} shrink-0`} aria-hidden {...traco}>
      {icones[nome]}
    </svg>
  );
}

function Cartao({ icone, rotulo, valor, detalhe }: { icone: string; rotulo: string; valor: number | null; detalhe?: string }) {
  return (
    <div className="rounded-2xl border border-linha bg-fundo p-4">
      <p className="flex items-center gap-2 text-sm font-bold text-tinta-suave">
        <span className="flex size-8 items-center justify-center rounded-full bg-suave text-primaria">
          <Icone nome={icone} />
        </span>
        {rotulo}
      </p>
      <p className="mt-3 text-3xl font-extrabold tracking-tight tabular-nums">{numero(valor)}</p>
      {detalhe && <p className="mt-1 text-sm text-tinta-suave">{detalhe}</p>}
    </div>
  );
}

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-extrabold">{titulo}</h2>
      {children}
    </section>
  );
}

/** Número pequeno com rótulo, para a linha de destaques de cada seção. */
function Destaque({ valor, rotulo }: { valor: string; rotulo: string }) {
  return (
    <div className="rounded-2xl border border-linha bg-fundo px-4 py-3">
      <p className="text-2xl font-extrabold tracking-tight tabular-nums">{valor}</p>
      <p className="text-sm text-tinta-suave">{rotulo}</p>
    </div>
  );
}

function Contador({ icone, texto }: { icone: string; texto: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icone nome={icone} pequeno />
      {texto}
    </span>
  );
}

function Ranking({ titulo, itens, vazio }: { titulo: string; itens: { nome: string; total: number }[]; vazio: string }) {
  const maior = Math.max(1, ...itens.map((i) => i.total));
  return (
    <div className="self-start rounded-2xl border border-linha bg-fundo p-4">
      <h3 className="text-sm font-bold text-tinta-suave">{titulo}</h3>
      {itens.length ? (
        <ul className="mt-3 space-y-2.5">
          {itens.map((i) => (
            <li key={i.nome} className="text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="min-w-0 truncate font-bold">{i.nome}</span>
                <span className="shrink-0 tabular-nums text-tinta-suave">{i.total.toLocaleString("pt-BR")}</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-suave">
                <div className="h-full rounded-full bg-primaria" style={{ width: `${(i.total / maior) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-tinta-suave">{vazio}</p>
      )}
    </div>
  );
}

function diaCurto(dia: string) {
  const [, m, d] = dia.split("-");
  return `${d}/${m}`;
}

export default async function Painel() {
  // Só quem está na lista PAINEL_EMAILS. Para todo o resto a página "não existe".
  if (!supabaseConfigurado) notFound();
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email_confirmed_at || !podeVerPainel(user.email)) notFound();

  const admin = criarClienteAdmin();
  const agora = new Date();
  const desde = (dias: number) => new Date(agora.getTime() - dias * DIA).toISOString();

  const [
    usuarios,
    professores,
    alunos,
    novos7,
    turmas,
    cursos,
    materias,
    atividades,
    atividadesPublicadas,
    resumos,
    resumosPublicos,
    envios,
    envios7,
    { data: recentes },
    { data: ultimos },
    listaTurmas,
    listaAtividades,
    { data: entregas },
  ] = await Promise.all([
    contar(admin, "perfil"),
    contar(admin, "perfil", (q) => q.eq("papel", "professor")),
    contar(admin, "perfil", (q) => q.eq("papel", "aluno")),
    contar(admin, "perfil", (q) => q.gte("criado_em", desde(7))),
    contar(admin, "turma"),
    contar(admin, "curso"),
    contar(admin, "materia"),
    contar(admin, "atividade"),
    contar(admin, "atividade", (q) => q.eq("publicada", true)),
    contar(admin, "resumo"),
    contar(admin, "resumo", (q) => q.eq("publico", true).eq("publicado", true)),
    contar(admin, "envio"),
    contar(admin, "envio", (q) => q.gte("enviado_em", desde(7))),
    admin.from("perfil").select("criado_em").gte("criado_em", desde(DIAS_GRAFICO)).limit(10000),
    admin.from("perfil").select("id, nome, papel, criado_em").order("criado_em", { ascending: false }).limit(10),
    buscarTurmas(admin),
    buscarAtividades(admin),
    admin.from("envio").select("atividade_id").limit(50000),
  ]);

  const entregasPorAtividade = contarPor((entregas ?? []).map((e) => e.atividade_id as string));
  const rt = resumoTurmas(listaTurmas, desde(7));
  const ra = resumoAtividades(listaAtividades, entregasPorAtividade, desde(7));
  const tituloPorAtividade = new Map(listaAtividades.map((a) => [a.id, a.titulo]));
  const maisEntregues = [...entregasPorAtividade.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([id, n]) => ({ nome: tituloPorAtividade.get(id) || "Atividade sem título", total: n }));

  const porDia = cadastrosPorDia((recentes ?? []).map((r) => r.criado_em as string), DIAS_GRAFICO, agora);
  const maiorDia = Math.max(0, ...porDia.map((d) => d.total));
  const maximo = Math.max(1, maiorDia);
  const hoje = porDia[porDia.length - 1]?.total ?? 0;
  const noMes = porDia.reduce((s, d) => s + d.total, 0);
  const atualizado = agora.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });

  return (
    <>
      <Cabecalho />
      <main className="mx-auto w-full max-w-6xl space-y-8 px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <div>
          <p className="text-sm font-bold text-primaria">Só você vê esta página</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Painel de controle</h1>
          <p className="mt-2 text-tinta-suave">Números da Repasa agora ({atualizado}). Recarregue a página para atualizar.</p>
        </div>

        <Secao titulo="Pessoas">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Cartao icone="pessoas" rotulo="Usuários" valor={usuarios} />
            <Cartao icone="professor" rotulo="Professores" valor={professores} />
            <Cartao icone="aluno" rotulo="Alunos" valor={alunos} />
            <Cartao icone="novo" rotulo="Novos em 7 dias" valor={novos7} detalhe={`${hoje.toLocaleString("pt-BR")} hoje`} />
          </div>
        </Secao>

        <Secao titulo="Conteúdo">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <Cartao icone="turma" rotulo="Turmas" valor={turmas} />
            <Cartao icone="curso" rotulo="Cursos" valor={cursos} />
            <Cartao icone="materia" rotulo="Matérias" valor={materias} />
            <Cartao icone="atividade" rotulo="Atividades" valor={atividades} detalhe={`${numero(atividadesPublicadas)} publicadas`} />
            <Cartao icone="resumo" rotulo="Resumos" valor={resumos} detalhe={`${numero(resumosPublicos)} públicos`} />
            <Cartao icone="envio" rotulo="Atividades entregues" valor={envios} detalhe={`${numero(envios7)} nos últimos 7 dias`} />
          </div>
        </Secao>

        <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
          <Secao titulo={`Cadastros por dia (últimos ${DIAS_GRAFICO} dias)`}>
            <div className="rounded-2xl border border-linha bg-fundo p-4">
              <p className="text-sm text-tinta-suave">
                <span className="font-extrabold text-tinta tabular-nums">{noMes.toLocaleString("pt-BR")}</span> cadastros no período · maior dia:{" "}
                <span className="font-bold text-tinta tabular-nums">{maiorDia}</span>
              </p>
              <div className="mt-4 flex h-40 items-end gap-[2px]" role="img" aria-label="Cadastros por dia nos últimos 30 dias">
                {porDia.map((d) => (
                  <div key={d.dia} className="group relative flex h-full flex-1 items-end" title={`${diaCurto(d.dia)}: ${d.total}`}>
                    <div
                      className="w-full rounded-t-[4px] bg-primaria transition-opacity group-hover:opacity-80"
                      style={{ height: d.total ? `${Math.max(4, (d.total / maximo) * 100)}%` : "2px", opacity: d.total ? undefined : 0.25 }}
                    />
                    <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-tinta px-2 py-1 text-xs font-bold text-fundo group-hover:block">
                      {diaCurto(d.dia)}: {d.total}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between text-xs text-tinta-suave tabular-nums">
                <span>{diaCurto(porDia[0].dia)}</span>
                <span>hoje</span>
              </div>
            </div>
          </Secao>

          <Secao titulo="Últimos cadastros">
            <ul className="divide-y divide-linha rounded-2xl border border-linha bg-fundo">
              {(ultimos ?? []).map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                  <span className="min-w-0 truncate font-bold">{p.nome || "Sem nome"}</span>
                  <span className="shrink-0 text-tinta-suave">
                    {p.papel === "professor" ? "Professor" : "Aluno"} · {dataCurta(p.criado_em)}
                  </span>
                </li>
              ))}
              {!ultimos?.length && <li className="px-4 py-3 text-sm text-tinta-suave">Ninguém ainda.</li>}
            </ul>
          </Secao>
        </div>

        <Secao titulo="Turmas">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <Destaque valor={numero(rt.total)} rotulo="turmas no total" />
            <Destaque valor={numero(rt.novas7)} rotulo="criadas em 7 dias" />
            <Destaque valor={numero(rt.professores)} rotulo="professores com turma" />
            <Destaque valor={rt.mediaAlunos.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} rotulo="alunos por turma, em média" />
            <Destaque valor={numero(rt.semAlunos)} rotulo="turmas sem alunos" />
            <Destaque valor={numero(rt.semAtividades)} rotulo="turmas sem atividades" />
          </div>
          <div className="mt-3 grid gap-3 lg:grid-cols-[2fr_1fr]">
            <div className="rounded-2xl border border-linha bg-fundo">
              <h3 className="border-b border-linha px-4 py-3 text-sm font-bold text-tinta-suave">Turmas mais recentes</h3>
              <ul className="divide-y divide-linha">
                {listaTurmas.slice(0, RECENTES).map((t) => (
                  <li key={t.id} className="px-4 py-3 text-sm">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="min-w-0 truncate font-bold">{t.nome}</span>
                      <span className="shrink-0 text-tinta-suave tabular-nums">{dataCurta(t.criada_em)}</span>
                    </div>
                    <p className="mt-0.5 truncate text-tinta-suave">
                      {nomeEmbutido(t.professor)} · {descricaoTurma(t)}
                    </p>
                    <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-tinta-suave">
                      <Contador icone="aluno" texto={plural(total(t.turma_aluno), "aluno", "alunos")} />
                      <Contador icone="atividade" texto={plural(total(t.atividade_turma), "atividade", "atividades")} />
                    </p>
                  </li>
                ))}
                {!listaTurmas.length && <li className="px-4 py-3 text-sm text-tinta-suave">Nenhuma turma ainda.</li>}
              </ul>
            </div>
            <Ranking titulo="Matérias das turmas" itens={rt.assuntos} vazio="Nenhuma turma ainda." />
          </div>
        </Secao>

        <Secao titulo="Atividades">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <Destaque valor={numero(ra.total)} rotulo="atividades no total" />
            <Destaque valor={numero(ra.novas7)} rotulo="criadas em 7 dias" />
            <Destaque valor={numero(ra.rascunhos)} rotulo="ainda em rascunho" />
            <Destaque valor={numero(ra.naBiblioteca)} rotulo="na biblioteca pública" />
            <Destaque valor={numero(ra.comPrazo)} rotulo="com prazo" />
            <Destaque valor={numero(ra.publicadasSemEntrega)} rotulo="publicadas sem entrega" />
          </div>
          <div className="mt-3 grid gap-3 lg:grid-cols-[2fr_1fr]">
            <div className="rounded-2xl border border-linha bg-fundo">
              <h3 className="border-b border-linha px-4 py-3 text-sm font-bold text-tinta-suave">Atividades mais recentes</h3>
              <ul className="divide-y divide-linha">
                {listaAtividades.slice(0, RECENTES).map((a) => {
                  const materia = materiaDaAtividade(a);
                  return (
                    <li key={a.id} className="px-4 py-3 text-sm">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="min-w-0 truncate font-bold">{a.titulo || "Atividade sem título"}</span>
                        <span className="shrink-0 text-tinta-suave tabular-nums">{dataCurta(a.criada_em)}</span>
                      </div>
                      <p className="mt-0.5 truncate text-tinta-suave">
                        {nomeEmbutido(a.professor)}
                        {materia && ` · ${materia}`} ·{" "}
                        <span className={a.publicada ? "font-bold text-primaria" : undefined}>{situacaoAtividade(a)}</span>
                      </p>
                      <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-tinta-suave">
                        <Contador icone="materia" texto={plural(total(a.exercicio), "exercício", "exercícios")} />
                        <Contador icone="turma" texto={plural(total(a.atividade_turma), "turma", "turmas")} />
                        <Contador icone="envio" texto={plural(entregasPorAtividade.get(a.id) ?? 0, "entrega", "entregas")} />
                        {a.prazo && (
                          <Contador
                            icone="prazo"
                            texto={`prazo ${new Date(`${a.prazo}T12:00:00Z`).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "UTC" })}`}
                          />
                        )}
                      </p>
                    </li>
                  );
                })}
                {!listaAtividades.length && <li className="px-4 py-3 text-sm text-tinta-suave">Nenhuma atividade ainda.</li>}
              </ul>
            </div>
            <div className="space-y-3 self-start">
              <Ranking titulo="Mais entregues" itens={maisEntregues} vazio="Nenhuma entrega ainda." />
              <Ranking titulo="Matérias das atividades" itens={ra.assuntos} vazio="Nenhuma atividade ainda." />
            </div>
          </div>
        </Secao>
      </main>
    </>
  );
}
