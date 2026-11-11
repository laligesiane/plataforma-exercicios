import { fmt } from "@/i18n/config";
import { obterDicionario, obterIdioma } from "@/i18n/servidor";
import Link from "next/link";
import { AssinarAgenda } from "@/components/AssinarAgenda";
import { Cabecalho } from "@/components/Cabecalho";
import { descreverTurma } from "@/lib/turmas";
import { chegouAoLimite, LIMITES_LIGADOS, limite } from "@/lib/limites";
import { exigirPapel } from "@/lib/perfil";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import { FormularioTurma } from "./FormularioTurma";

export default async function PainelProfessor() {
  const perfil = await exigirPapel("professor");
  const [d, idioma] = await Promise.all([obterDicionario(), obterIdioma()]);
  const t = d.professor;
  const supabase = await criarClienteServidor();

  const [{ data: plano }, { data: turmas }, { data: pedidos }, { count: totalAtividades }] = await Promise.all([
    supabase.from("plano").select("nome, max_turmas, max_alunos_por_turma, max_atividades_por_turma").eq("id", perfil.plano_id).single(),
    supabase
      .from("turma")
      .select("id, nome, materia, idioma_ensinado, idioma_instrucao, nivel, turma_aluno(count)")
      .order("criada_em"),
    supabase.from("pedido_aula").select("turma_id").eq("status", "pendente"),
    supabase.from("atividade").select("id", { count: "exact", head: true }).eq("professor_id", perfil.id),
  ]);
  const pedidosPorTurma = new Map<string, number>();
  for (const p of pedidos ?? []) pedidosPorTurma.set(p.turma_id, (pedidosPorTurma.get(p.turma_id) ?? 0) + 1);

  const totalTurmas = turmas?.length ?? 0;
  const maxTurmas = limite(plano?.max_turmas);
  const podeCriar = !chegouAoLimite(totalTurmas, plano?.max_turmas);
  // Primeiros passos: some quando os três estiverem feitos.
  const passos = [
    { feito: totalTurmas > 0, titulo: t.passoTurma, texto: t.passoTurmaTexto, href: "#nova-turma" },
    { feito: (totalAtividades ?? 0) > 0, titulo: t.passoAtividade, texto: t.passoAtividadeTexto, href: "/professor/atividades" },
    {
      feito: (turmas ?? []).some((tu) => (tu.turma_aluno[0]?.count ?? 0) > 0),
      titulo: t.passoAlunos,
      texto: t.passoAlunosTexto,
      href: turmas?.[0] ? `/professor/turmas/${turmas[0].id}` : "#nova-turma",
    },
  ];
  const mostrarPassos = passos.some((p) => !p.feito);

  return (
    <>
      <Cabecalho />
      <main className="mx-auto w-full max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight">{perfil.nome ? fmt(t.olaNome, { nome: perfil.nome }) : t.ola}</h1>
        {LIMITES_LIGADOS && plano && maxTurmas != null && (
          <p className="mt-2 text-tinta-suave">
            {t.plano} <strong className="text-tinta">{plano.nome}</strong>:{" "}
            <span className="tabular-nums">{fmt(t.planoTurmas, { n: totalTurmas, max: maxTurmas })}</span>
            {fmt(t.planoLimites, { alunos: plano.max_alunos_por_turma ?? "", atividades: plano.max_atividades_por_turma ?? "" })}
          </p>
        )}

        {mostrarPassos && (
          <section aria-labelledby="primeiros-passos" className="mt-6 rounded-2xl bg-primaria-suave p-5 sm:p-6">
            <h2 id="primeiros-passos" className="text-lg font-extrabold">
              {t.primeirosPassos}
            </h2>
            <ol className="mt-3 grid gap-3 md:grid-cols-3">
              {passos.map((p, i) => (
                <li key={p.titulo}>
                  <Link
                    href={p.href}
                    className={`flex h-full gap-3 rounded-2xl bg-fundo p-4 transition-colors hover:ring-2 hover:ring-primaria ${p.feito ? "opacity-70" : ""}`}
                  >
                    <span
                      className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${p.feito ? "bg-primaria text-white" : "bg-primaria-suave text-primaria"}`}
                      aria-hidden
                    >
                      {p.feito ? (
                        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                          <path d="m5 12 5 5 9-10" />
                        </svg>
                      ) : (
                        i + 1
                      )}
                    </span>
                    <span>
                      <span className={`block font-bold ${p.feito ? "line-through" : ""}`}>{p.titulo}</span>
                      <span className="block text-sm text-tinta-suave">{p.texto}</span>
                      {p.feito && <span className="sr-only">{t.passoFeito}</span>}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        )}


        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-bold">{t.suasTurmas}</h2>
          {turmas && turmas.length > 0 ? (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {turmas.map((turma) => (
                <li key={turma.id}>
                  <Link
                    href={`/professor/turmas/${turma.id}`}
                    className="block rounded-2xl border border-linha p-5 transition-colors hover:border-primaria"
                  >
                    <span className="block font-bold">{turma.nome}</span>
                    <span className="mt-1 block text-sm text-tinta-suave">
                      {descreverTurma(turma, d.linguas, idioma)}
                    </span>
                    <span className="mt-3 inline-block rounded-full bg-primaria-suave px-3 py-1 text-xs font-bold text-primaria tabular-nums">
                      {(turma.turma_aluno[0]?.count ?? 0) === 1 ? t.aluno1 : fmt(t.alunos, { n: turma.turma_aluno[0]?.count ?? 0 })}
                    </span>
                    {(pedidosPorTurma.get(turma.id) ?? 0) > 0 && (
                      <span className="mt-3 ml-2 inline-block rounded-full bg-tinta px-3 py-1 text-xs font-bold text-fundo tabular-nums">
                        {pedidosPorTurma.get(turma.id) === 1 ? t.pedido1 : fmt(t.pedidosN, { n: pedidosPorTurma.get(turma.id) ?? 0 })}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-tinta-suave">{t.semTurmas}</p>
          )}
        </section>

        {/* Com turmas criadas, o formulário fica recolhido para não ocupar a tela toda. */}
        <details id="nova-turma" open={totalTurmas === 0} className="group mt-8 rounded-2xl border border-linha p-5 sm:p-6">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-lg font-bold [&::-webkit-details-marker]:hidden">
            {t.novaTurma}
            <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-tinta-suave transition-transform group-open:rotate-180" aria-hidden fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>
          <div className="mt-4">
            {podeCriar ? (
              <FormularioTurma />
            ) : (
              <p className="rounded-xl bg-suave px-3.5 py-2.5 text-sm text-tinta-suave">
                {fmt(t.limiteTurmas, { plano: plano?.nome ?? "" })}
              </p>
            )}
          </div>
        </details>

        <Link
          href="/professor/atividades"
          className="mt-4 flex items-center justify-between gap-4 rounded-2xl bg-primaria-suave p-5 transition-opacity hover:opacity-90"
        >
          <span>
            <span className="block font-bold text-primaria">{t.atividades}</span>
            <span className="mt-0.5 block text-sm">{t.atividadesTexto}</span>
          </span>
          <span aria-hidden className="text-xl font-bold text-primaria">→</span>
        </Link>


        <div className="mt-8">
          <AssinarAgenda perfilId={perfil.id} />
        </div>
      </main>
    </>
  );
}
