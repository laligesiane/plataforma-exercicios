import { LANG_HTML, fmt } from "@/i18n/config";
import { obterDicionario, obterIdioma } from "@/i18n/servidor";
import Link from "next/link";
import { proximaAula, type Horario } from "@/lib/agenda";
import { formatarData, hojeNoFuso, tituloAula } from "@/lib/aulas";
import { proximasAulas } from "@/lib/pedidos";
import { exigirPapel } from "@/lib/perfil";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import { montarParaFazer, rotuloPrazo, type CompromissoAluno } from "@/lib/parafazer";
import { diasDeEstudo } from "@/lib/sequencia";
import { continuarDeOndeParou } from "@/lib/continuar";
import { agendaDeHoje } from "@/lib/hoje";
import { camposDataTurma, somarDias, type DataTurma } from "@/lib/importar-calendario";
import { AgendaHoje, IconeAgenda } from "./AgendaHoje";
import { CartaoCurso } from "./cursos/CartaoCurso";
import { carregarCursos, SEM_CURSO } from "./cursos/dados";
import { SequenciaBrotinho } from "./SequenciaBrotinho";
import { carregarResumosDoAluno } from "./dados";
import { LayoutConta } from "./LayoutConta";
import { CampoCodigoTurma } from "@/components/CampoCodigoTurma";
import { icones } from "@/components/navegacao";
import { cores, type Cor } from "@/lib/mapas";
import type { ReactNode } from "react";


export default async function MinhaConta() {
  const perfil = await exigirPapel("aluno");
  const supabase = await criarClienteServidor();
  const hoje = hojeNoFuso();
  const [d, idioma] = await Promise.all([obterDicionario(), obterIdioma()]);
  const tx = d.aluno;
  const locale = LANG_HTML[idioma];
  const formatoDia = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

  const [{ data: turmas }, { data: atribuicoes }, { data: horarios }, { data: aulasDb }, { data: materias }, { count: pendentes }, { count: paraRepassar }, { data: envios }, { data: compromissosDb }, { data: momentosResposta }, { data: momentosRevisao }, { data: datasDb }, resumos, meusCursos] =
    await Promise.all([
      supabase.from("turma").select("id, nome"),
      supabase.from("atividade_turma").select("turma(nome), atividade(id, titulo, prazo, publicada)"),
      supabase.from("turma_horario").select("turma_id, dia_semana, hora_inicio, duracao_min, fuso"),
      supabase.from("aula").select("id, turma_id, data, titulo").gte("data", hoje).order("data"),
      supabase.from("materia").select("id, nome, cor, resumo(count)").order("criada_em"),
      supabase.from("pedido_aula").select("id", { count: "exact", head: true }).eq("aluno_id", perfil.id).eq("status", "pendente"),
      supabase
        .from("revisao")
        .select("id", { count: "exact", head: true })
        .eq("aluno_id", perfil.id)
        .is("concluida_em", null)
        .lte("proxima_em", hoje),
      supabase.from("envio").select("atividade_id").eq("aluno_id", perfil.id),
      supabase.from("compromisso").select("id, titulo, data, hora, feito, tipo, materia").eq("aluno_id", perfil.id).eq("feito", false),
      supabase
        .from("resposta")
        .select("criada_em, atividade_id")
        .eq("aluno_id", perfil.id)
        .gte("criada_em", new Date(Date.now() - 40 * 86_400_000).toISOString())
        .order("criada_em", { ascending: false })
        .limit(1000),
      supabase
        .from("revisao")
        .select("atualizada_em")
        .eq("aluno_id", perfil.id)
        .gte("atualizada_em", new Date(Date.now() - 40 * 86_400_000).toISOString()),
      // Períodos (férias, recesso) que começaram antes ainda contam hoje.
      supabase.from("data_turma").select(camposDataTurma).gte("data", somarDias(hoje, -120)).lte("data", hoje),
      carregarResumosDoAluno(),
      carregarCursos(),
    ]);

  const nomeTurma = new Map((turmas ?? []).map((t) => [t.id, t.nome]));
  type Atribuicao = { turma: { nome: string } | null; atividade: { id: string; titulo: string; prazo: string | null; publicada: boolean } | null };
  const atribuidas = ((atribuicoes ?? []) as unknown as Atribuicao[]).filter((a) => a.atividade?.publicada !== false);
  const porAtividade = new Map(
    atribuidas.flatMap((a) =>
      a.atividade ? [[a.atividade.id, { ...a.atividade, turma: a.turma?.nome ?? "" }] as const] : [],
    ),
  );
  const todasPendencias = montarParaFazer(
    [...porAtividade.values()],
    new Set((envios ?? []).map((e) => e.atividade_id as string)),
    (compromissosDb ?? []) as CompromissoAluno[],
    d.datas,
  );
  // O que é de hoje ou está atrasado já aparece na "Agenda de hoje": aqui fica só o que vem depois.
  const paraFazer = todasPendencias.filter((p) => !p.data || p.data > hoje);
  // Conta como estudo: responder atividade, repassar erros e mexer nos próprios resumos.
  const diasEstudados = diasDeEstudo([
    ...(momentosResposta ?? []).map((r) => r.criada_em as string),
    ...(momentosRevisao ?? []).map((r) => r.atualizada_em as string),
    ...resumos.filter((r) => !r.turma_id).map((r) => r.atualizado_em),
  ]);

  // Próximo compromisso: a aula marcada mais próxima ou o próximo horário semanal.
  const aulaMarcada = proximasAulas(aulasDb ?? [], hoje)[0] ?? null;
  const semanal = proximaAula((horarios ?? []) as (Horario & { turma_id: string })[]);
  const semanalData = semanal && `${semanal.ano}-${String(semanal.mes).padStart(2, "0")}-${String(semanal.dia).padStart(2, "0")}`;
  const proxima =
    aulaMarcada && (!semanalData || aulaMarcada.data <= semanalData)
      ? {
          quando: aulaMarcada.data === hoje ? d.datas.hoje : formatarData(aulaMarcada.data, locale),
          oque: `${tituloAula(aulaMarcada, d.datas, locale)} · ${nomeTurma.get(aulaMarcada.turma_id) ?? ""}`,
        }
      : semanal
        ? {
            quando: fmt(d.datas.as, { data: formatoDia.format(new Date(Date.UTC(semanal.ano, semanal.mes - 1, semanal.dia))), hora: semanal.horario.hora_inicio.slice(0, 5) }),
            oque: nomeTurma.get((semanal.horario as Horario & { turma_id: string }).turma_id) ?? d.datas.aulaDaTurma,
          }
        : null;

  const itensHoje = agendaDeHoje({
    hoje,
    nomeTurma,
    aulas: aulasDb ?? [],
    horarios: horarios ?? [],
    atividades: [...porAtividade.values()],
    enviadas: new Set((envios ?? []).map((e) => e.atividade_id as string)),
    compromissos: (compromissosDb ?? []) as (CompromissoAluno & { hora: string | null })[],
    datasTurma: (datasDb ?? []) as DataTurma[],
    t: d.datas,
  });

  // Conta nova, sem turma e sem matéria: em vez de zeros, mostra os dois caminhos para começar.
  const novo = (materias ?? []).length === 0 && (turmas ?? []).length === 0;

  const continuar = continuarDeOndeParou(
    (momentosResposta ?? []) as { atividade_id: string; criada_em: string }[],
    porAtividade,
    new Set((envios ?? []).map((e) => e.atividade_id as string)),
    resumos,
  );

  const agenda = (
    <AgendaHoje
      itens={itensHoje}
      proxima={proxima}
      pedidosAguardando={pendentes ?? 0}
      podeMarcar={(turmas ?? []).length > 0}
    />
  );

  return (
    <LayoutConta titulo={perfil.nome ? fmt(tx.olaNome, { nome: perfil.nome }) : tx.ola} descricao={tx.descricao}>
      {/* Duas colunas no computador: à esquerda o que fazer, à direita o progresso e os seus cursos.
          No celular fica uma coluna só, na mesma ordem. Todos os blocos usam o mesmo título com ícone. */}
      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-8">
        <div className="flex min-w-0 flex-col gap-6">
          {novo && (
            <section aria-labelledby="boas-vindas">
              <h2 id="boas-vindas" className="text-xl font-extrabold">
                {tx.boasVindas}
              </h2>
              <p className="mt-1 text-tinta-suave">{tx.boasVindasTexto}</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col rounded-2xl border border-linha p-5">
                  <IconeQuadro>{icones.turmas}</IconeQuadro>
                  <p className="mt-3 font-extrabold">{tx.tenhoProfessor}</p>
                  <p className="mt-1 text-sm text-tinta-suave">{tx.tenhoProfessorTexto}</p>
                  <div className="mt-auto">
                    <CampoCodigoTurma compacto />
                  </div>
                </div>
                <div className="flex flex-col rounded-2xl border border-linha p-5">
                  <IconeQuadro>{icones.materias}</IconeQuadro>
                  <p className="mt-3 font-extrabold">{tx.estudoSozinho}</p>
                  <p className="mt-1 text-sm text-tinta-suave">{tx.estudoSozinhoTexto}</p>
                  <div className="mt-auto pt-3">
                    <Link
                      href="/aluno/cursos"
                      className="inline-flex h-11 items-center rounded-full bg-primaria px-5 text-sm font-bold text-white transition-opacity hover:opacity-90"
                    >
                      {tx.criarCurso}
                    </Link>
                  </div>
                </div>
              </div>
              <LinhaLink href="/aluno/resumos/novo" icone={icones.resumos} titulo={tx.escreverResumo} detalhe={tx.escreverResumoTexto} className="mt-3" />
              <LinhaLink href="/experimente" icone={iconePlay} titulo={tx.experimentarDemo} detalhe={tx.demoTexto} className="mt-3" />
            </section>
          )}

          {!novo && agenda}

          {(paraRepassar ?? 0) > 0 && (
            <LinhaLink
              href="/aluno/revisar"
              icone={icones.repasar}
              titulo={tx.repasarErros}
              detalhe={paraRepassar === 1 ? tx.voltam1 : fmt(tx.voltamN, { n: paraRepassar ?? 0 })}
              acao={tx.comecar}
              destaque
            />
          )}

          {continuar.length > 0 && (
            <Bloco titulo={tx.continuar} icone={<IconeAgenda nome="atraso" />}>
              <ul className="grid gap-2 sm:grid-cols-2">
                {continuar.map((c) => (
                  <li key={c.href}>
                    <LinhaLink
                      href={c.href}
                      icone={c.tipo === "Atividade" ? icones.atividades : icones.resumos}
                      rotulo={c.tipo === "Atividade" ? d.datas.atividade : d.datas.resumo}
                      titulo={c.titulo}
                    />
                  </li>
                ))}
              </ul>
            </Bloco>
          )}

          {paraFazer.length > 0 && (
            <Bloco titulo={tx.paraFazer} icone={icones.atividades} link={{ href: "/aluno/agenda", texto: tx.verTodos }}>
              <ul className="divide-y divide-linha rounded-2xl border border-linha px-4">
                {paraFazer.slice(0, 6).map((p) => {
                  const prazo = rotuloPrazo(p.data, hoje, d.datas, p.tipoData);
                  return (
                    <li key={p.chave}>
                      <Link href={p.href} className="group flex items-center gap-3 py-3">
                        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-suave text-tinta-suave group-hover:bg-primaria-suave group-hover:text-primaria">
                          <IconeAgenda nome={p.origem === "atividade" ? "atividade" : "compromisso"} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-bold group-hover:text-primaria">{p.titulo}</span>
                          <span className="block truncate text-sm text-tinta-suave">
                            {p.origem === "atividade" ? d.datas.atividade : d.datas.compromisso}
                            {p.detalhe ? ` · ${p.detalhe}` : ""}
                          </span>
                        </span>
                        {prazo && (
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${prazo.atrasado ? "bg-erro-fundo text-erro" : "bg-suave text-tinta-suave"}`}
                          >
                            {prazo.texto}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {paraFazer.length > 6 && <p className="mt-2 text-sm text-tinta-suave">{fmt(tx.eMais, { n: paraFazer.length - 6 })}</p>}
            </Bloco>
          )}
        </div>

        {/* Coluna da direita no computador: a semana com o Brotinho, os cursos e os resumos. */}
        <div className="flex min-w-0 flex-col gap-6">
          <SequenciaBrotinho dias={diasEstudados} hoje={hoje} />

          {(materias ?? []).length > 0 && (
            <Bloco titulo={tx.meusCursos} icone={icones.materias} link={{ href: "/aluno/cursos", texto: tx.verTodos }}>
              <ul className="flex flex-col gap-2">
                {meusCursos.cursos.map((c) => (
                  <li key={c.id}>
                    <CartaoCurso
                      href={`/aluno/cursos/${c.id}`}
                      nome={c.nome}
                      materias={c.materias.length}
                      resumos={c.resumos}
                      coresMaterias={c.materias.map((m) => m.cor)}
                      inicio={c.inicio}
                      duracaoMeses={c.duracao_meses}
                      etapa={c.etapa}
                      compacto
                    />
                  </li>
                ))}
                {meusCursos.semCurso.length > 0 && (
                  <li>
                    <CartaoCurso
                      href={`/aluno/cursos/${SEM_CURSO}`}
                      nome={tx.semCurso}
                      materias={meusCursos.semCurso.length}
                      resumos={meusCursos.resumosSemCurso}
                      coresMaterias={meusCursos.semCurso.map((m) => m.cor)}
                      discreto
                      compacto
                    />
                  </li>
                )}
              </ul>
            </Bloco>
          )}

          {resumos.length > 0 && (
            <Bloco titulo={tx.resumosRecentes} icone={icones.resumos} link={{ href: "/aluno/cursos", texto: tx.verTodos }}>
              <ul className="divide-y divide-linha rounded-2xl border border-linha px-4">
                {resumos.slice(0, 4).map((r) => (
                  <li key={r.id}>
                    <Link href={`/aluno/resumos/${r.id}`} className="group flex items-center gap-3 py-2.5">
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ background: cores[r.cor_materia && r.cor_materia in cores ? (r.cor_materia as Cor) : "menta"].traco }}
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1 truncate font-bold group-hover:text-primaria">{r.titulo_exibido}</span>
                      {r.origem && <span className="max-w-[40%] shrink-0 truncate text-sm text-tinta-suave">{r.origem}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </Bloco>
          )}

          {/* Escrever um resumo sem precisar criar curso nem matéria antes. */}
          {!novo && <LinhaLink href="/aluno/resumos/novo" icone={icones.resumos} titulo={tx.escreverResumo} detalhe={tx.escreverResumoTexto} />}
        </div>
      </div>
    </LayoutConta>
  );
}

/** "Assistir": a aula de demonstração. Traço, no mesmo estilo dos ícones do menu. */
const iconePlay = (
  <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M10 8.5v7l5.5-3.5z" />
  </svg>
);

/** Ícone do menu num quadradinho verde-claro (o mesmo tamanho em todo o Início). */
function IconeQuadro({ children, suave = false }: { children: ReactNode; suave?: boolean }) {
  return (
    <span
      className={`grid size-10 shrink-0 place-items-center rounded-xl [&>svg]:size-5 ${suave ? "bg-suave text-tinta-suave" : "bg-primaria-suave text-primaria"}`}
      aria-hidden
    >
      {children}
    </span>
  );
}

/** Bloco do Início: título com ícone (e "Ver todos" à direita) e o conteúdo logo abaixo. */
function Bloco({ titulo, icone, link, children }: { titulo: string; icone: ReactNode; link?: { href: string; texto: string }; children: ReactNode }) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <span className="text-primaria [&>svg]:size-5" aria-hidden>
            {icone}
          </span>
          {titulo}
        </h2>
        {link && (
          <Link href={link.href} className="shrink-0 text-sm font-bold text-primaria hover:underline">
            {link.texto}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

/** Linha clicável: ícone, título (com rótulo ou detalhe) e, no fim, um botão ou uma setinha. */
function LinhaLink({
  href,
  icone,
  titulo,
  rotulo,
  detalhe,
  acao,
  destaque = false,
  className = "",
}: {
  href: string;
  icone: ReactNode;
  titulo: string;
  rotulo?: string;
  detalhe?: string;
  acao?: string;
  destaque?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group flex items-center gap-3 rounded-2xl border p-3.5 transition-colors hover:border-primaria ${
        destaque ? "border-primaria/40 bg-primaria-suave/40" : "border-linha"
      } ${className}`}
    >
      <IconeQuadro>{icone}</IconeQuadro>
      <span className="min-w-0 flex-1">
        {rotulo && <span className="block text-xs font-bold text-primaria">{rotulo}</span>}
        <span className="block truncate font-bold group-hover:text-primaria">{titulo}</span>
        {detalhe && <span className="block text-sm text-tinta-suave">{detalhe}</span>}
      </span>
      {acao ? (
        <span className="shrink-0 rounded-full bg-primaria px-4 py-1.5 text-sm font-bold text-white">{acao}</span>
      ) : (
        <svg
          viewBox="0 0 24 24"
          aria-hidden
          className="size-5 shrink-0 text-tinta-suave group-hover:text-primaria"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m9 6 6 6-6 6" />
        </svg>
      )}
    </Link>
  );
}
