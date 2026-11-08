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

  const [{ data: plano }, { data: turmas }, { data: pedidos }] = await Promise.all([
    supabase.from("plano").select("nome, max_turmas, max_alunos_por_turma, max_atividades_por_turma").eq("id", perfil.plano_id).single(),
    supabase
      .from("turma")
      .select("id, nome, materia, idioma_ensinado, idioma_instrucao, turma_aluno(count)")
      .order("criada_em"),
    supabase.from("pedido_aula").select("turma_id").eq("status", "pendente"),
  ]);
  const pedidosPorTurma = new Map<string, number>();
  for (const p of pedidos ?? []) pedidosPorTurma.set(p.turma_id, (pedidosPorTurma.get(p.turma_id) ?? 0) + 1);

  const totalTurmas = turmas?.length ?? 0;
  const maxTurmas = limite(plano?.max_turmas);
  const podeCriar = !chegouAoLimite(totalTurmas, plano?.max_turmas);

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

        <Link
          href="/professor/atividades"
          className="mt-6 flex items-center justify-between gap-4 rounded-2xl bg-primaria-suave p-5 transition-opacity hover:opacity-90"
        >
          <span>
            <span className="block font-bold text-primaria">{t.atividades}</span>
            <span className="mt-0.5 block text-sm">{t.atividadesTexto}</span>
          </span>
          <span aria-hidden className="text-xl font-bold text-primaria">→</span>
        </Link>

        <div className="mt-4">
          <AssinarAgenda perfilId={perfil.id} />
        </div>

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
                      {fmt(t.alunos, { n: turma.turma_aluno[0]?.count ?? 0 })}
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

        <section className="mt-8 rounded-2xl border border-linha p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-bold">{t.novaTurma}</h2>
          {podeCriar ? (
            <FormularioTurma />
          ) : (
            <p className="rounded-xl bg-suave px-3.5 py-2.5 text-sm text-tinta-suave">
              {fmt(t.limiteTurmas, { plano: plano?.nome ?? "" })}
            </p>
          )}
        </section>
      </main>
    </>
  );
}
