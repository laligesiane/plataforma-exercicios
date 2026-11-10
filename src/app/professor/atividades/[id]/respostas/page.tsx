import Link from "next/link";
import { notFound } from "next/navigation";
import { Cabecalho } from "@/components/Cabecalho";
import { fmt, LANG_HTML } from "@/i18n/config";
import type { Dicionario } from "@/i18n/dicionarios/pt";
import { obterDicionario, obterIdioma } from "@/i18n/servidor";
import { normalizarBasico } from "@/lib/correcao/normalizar";
import { carregarAtividade } from "@/lib/atividades/carregar";
import { ehAutomatico, ehUuid, type ExercicioAutomatico as Exercicio } from "@/lib/atividades/modelo";
import { textoDoItem } from "@/lib/atividades/resumo";
import { exigirPapel } from "@/lib/perfil";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import { ResponderDuvida } from "./ResponderDuvida";

type Resposta = { aluno_id: string; item_id: string; valor: string; status: string };
type Aluno = { id: string; nome: string | null; email: string };

export default async function RespostasAtividade({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const professor = await exigirPapel("professor");
  if (!ehUuid(id)) notFound();

  const supabase = await criarClienteServidor();
  const [d, idioma] = await Promise.all([obterDicionario(), obterIdioma()]);
  const t = d.respostasPro;
  const [carregada, { data: respostas }, { data: atribuicoes }, { data: envios }, { data: duvidas }] = await Promise.all([
    carregarAtividade(id),
    supabase.from("resposta").select("aluno_id, item_id, valor, status").eq("atividade_id", id).order("criada_em"),
    supabase.from("atividade_turma").select("turma(nome, turma_aluno(perfil(id, nome, email)))").eq("atividade_id", id),
    supabase.from("envio").select("aluno_id, enviado_em").eq("atividade_id", id).order("enviado_em"),
    supabase
      .from("duvida")
      .select("id, aluno_id, exercicio_id, texto, resposta, criada_em")
      .eq("atividade_id", id)
      .order("criada_em", { ascending: false }),
  ]);

  // Último envio de cada aluno (fica vazio se a tabela ainda não existir).
  const ultimoEnvio = new Map<string, string>();
  for (const e of envios ?? []) ultimoEnvio.set(e.aluno_id, e.enviado_em);
  const quando = (iso: string) =>
    new Date(iso).toLocaleString(LANG_HTML[idioma], {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "America/Sao_Paulo",
    });
  if (!carregada || carregada.atividade.professor_id !== professor.id) notFound();

  const { atividade } = carregada;
  // Produção e Kahoot não têm correção automática: ficam fora desta conta.
  const exercicios = carregada.exercicios.filter(ehAutomatico);
  const temProducao = carregada.exercicios.some((e) => e.tipo === "producao");
  const itens = exercicios.flatMap((e): { id: string }[] => e.itens);

  // Alunos das turmas que receberam a atividade (sem repetir quem está em duas).
  const alunos = new Map<string, Aluno>();
  for (const a of atribuicoes ?? []) {
    const turma = a.turma as unknown as { turma_aluno: { perfil: Aluno | null }[] } | null;
    for (const m of turma?.turma_aluno ?? []) if (m.perfil) alunos.set(m.perfil.id, m.perfil);
  }

  const lista = (respostas ?? []) as Resposta[];
  const ultima = new Map<string, Resposta>(); // aluno:item → última resposta
  const tentativas = new Map<string, number>();
  for (const r of lista) {
    ultima.set(`${r.aluno_id}:${r.item_id}`, r);
    tentativas.set(r.aluno_id, (tentativas.get(r.aluno_id) ?? 0) + 1);
  }

  const linhas = [...alunos.values()]
    .map((aluno) => {
      let respondidos = 0;
      let certos = 0;
      for (const item of itens) {
        const r = ultima.get(`${aluno.id}:${item.id}`);
        if (!r) continue;
        respondidos++;
        if (r.status !== "errado") certos++;
      }
      return { aluno, respondidos, certos, tentativas: tentativas.get(aluno.id) ?? 0 };
    })
    .sort((a, b) => (a.aluno.nome ?? a.aluno.email).localeCompare(b.aluno.nome ?? b.aluno.email));

  return (
    <>
      <Cabecalho />
      <main className="mx-auto w-full max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <Link href={`/professor/atividades/${id}`} className="text-sm font-bold text-primaria hover:underline">
          {t.voltarEditor}
        </Link>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight">{atividade.titulo}</h1>
        <p className="mt-2 text-tinta-suave">{t.subtitulo}</p>
        {temProducao && (
          <Link
            href={`/professor/atividades/${id}/producoes`}
            className="mt-4 inline-block rounded-full bg-primaria px-5 py-2 text-sm font-bold text-white hover:opacity-90"
          >
            {t.corrigirProducoes}
          </Link>
        )}

        {(duvidas ?? []).length > 0 && (
          <section id="duvidas" className="mt-8 rounded-2xl border border-linha p-5 sm:p-6">
            <h2 className="text-lg font-bold">
              {t.duvidas}{" "}
              {(duvidas ?? []).some((dv) => !dv.resposta) && (
                <span className="rounded-full bg-aviso-fundo px-2.5 py-0.5 text-xs font-bold text-aviso">
                  {fmt(t.semResposta, { n: (duvidas ?? []).filter((dv) => !dv.resposta).length })}
                </span>
              )}
            </h2>
            <ul className="mt-3 divide-y divide-linha">
              {(duvidas ?? []).map((dv) => {
                const aluno = alunos.get(dv.aluno_id);
                const n = carregada.exercicios.findIndex((e) => e.id === dv.exercicio_id) + 1;
                return (
                  <li key={dv.id} className="py-3 text-sm">
                    <p className="text-xs text-tinta-suave">
                      {aluno?.nome ?? aluno?.email ?? t.aluno} · {fmt(t.exercicioN, { n: n || "?" })} · {quando(dv.criada_em)}
                    </p>
                    <p className="mt-1 font-semibold">{dv.texto}</p>
                    <ResponderDuvida id={dv.id} atividadeId={id} resposta={dv.resposta} />
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section className="mt-8 rounded-2xl border border-linha p-5 sm:p-6">
          <h2 className="text-lg font-bold">{t.porAluno}</h2>
          {linhas.length > 0 ? (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-tinta-suave">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">{t.aluno}</th>
                    <th className="py-2 pr-3 font-semibold tabular-nums">{t.respondidos}</th>
                    <th className="py-2 pr-3 font-semibold tabular-nums">{t.certos}</th>
                    <th className="py-2 pr-3 font-semibold tabular-nums">{t.tentativas}</th>
                    <th className="py-2 font-semibold">{t.enviou}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-linha">
                  {linhas.map(({ aluno, respondidos, certos, tentativas }) => (
                    <tr key={aluno.id}>
                      <td className="py-2.5 pr-3">
                        <span className="block font-semibold">{aluno.nome ?? t.semNome}</span>
                        <span className="block text-xs break-all text-tinta-suave">{aluno.email}</span>
                      </td>
                      <td className="py-2.5 pr-3 tabular-nums">{fmt(t.deTotal, { n: respondidos, total: itens.length })}</td>
                      <td className="py-2.5 pr-3 font-bold tabular-nums">
                        {respondidos > 0 ? <span className={certos === respondidos ? "text-certo" : ""}>{certos}</span> : "–"}
                      </td>
                      <td className="py-2.5 pr-3 tabular-nums">{tentativas}</td>
                      <td className="py-2.5 text-tinta-suave tabular-nums">
                        {ultimoEnvio.has(aluno.id) ? quando(ultimoEnvio.get(aluno.id)!) : "–"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-2 text-sm text-tinta-suave">{t.nenhumAluno}</p>
          )}
        </section>

        <section className="mt-6 rounded-2xl border border-linha p-5 sm:p-6">
          <h2 className="text-lg font-bold">{t.errosComuns}</h2>
          <p className="mt-1 text-sm text-tinta-suave">{t.errosComunsTexto}</p>
          <div className="mt-4 space-y-5">
            {exercicios.map((exercicio, i) => (
              <ErrosDoExercicio key={exercicio.id} numero={i + 1} exercicio={exercicio} respostas={lista} t={t} />
            ))}
          </div>
        </section>
      </main>
    </>
  );
}

function ErrosDoExercicio({
  numero,
  exercicio,
  respostas,
  t,
}: {
  numero: number;
  exercicio: Exercicio;
  respostas: Resposta[];
  t: Dicionario["respostasPro"];
}) {
  return (
    <div>
      <h3 className="font-bold">
        {numero}. {exercicio.titulo}
      </h3>
      <ul className="mt-2 divide-y divide-linha">
        {exercicio.itens.map((item) => {
          const erradas = respostas.filter((r) => r.item_id === item.id && r.status === "errado");
          const contagem = new Map<string, number>();
          for (const r of erradas) {
            const chave = item.tipo === "lacuna" || item.tipo === "arrastar" ? normalizarBasico(r.valor) : r.valor;
            contagem.set(chave, (contagem.get(chave) ?? 0) + 1);
          }
          const ordenadas = [...contagem.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

          return (
            <li key={item.id} className="py-2.5 text-sm">
              <p>{textoDoItem(item)}</p>
              {ordenadas.length > 0 ? (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {ordenadas.map(([valor, vezes]) => {
                    const { texto, prevista } = descreverErro(exercicio, item, valor);
                    return (
                      <span
                        key={valor}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${prevista ? "bg-erro-fundo text-erro" : "bg-aviso-fundo text-aviso"}`}
                        title={prevista ? t.erroPrevisto : t.semExplicacao}
                      >
                        {texto} ×{vezes}
                        {prevista ? "" : t.naoPrevisto}
                      </span>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-1 text-xs text-tinta-suave">{t.nenhumErro}</p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

type ItemQualquer = Exercicio["itens"][number];

/** Como mostrar uma resposta errada e se ela já tem explicação própria. */
function descreverErro(exercicio: Exercicio, item: ItemQualquer, valor: string) {
  switch (item.tipo) {
    case "lacuna":
    case "arrastar":
      return { texto: valor, prevista: item.errosPrevistos.some((e) => normalizarBasico(e.valor) === valor) };
    case "multipla_escolha": {
      const alt = item.alternativas.find((a) => a.id === valor);
      return { texto: alt?.texto ?? "?", prevista: Boolean(alt?.explicacao) };
    }
    case "classificar": {
      const coluna = exercicio.tipo === "classificar" ? exercicio.colunas.find((c) => c.id === valor) : undefined;
      return { texto: coluna?.nome ?? "?", prevista: true };
    }
    case "relacionar":
      return { texto: valor, prevista: true };
  }
}
