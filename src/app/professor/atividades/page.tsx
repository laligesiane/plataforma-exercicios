import Link from "next/link";
import { fmt } from "@/i18n/config";
import { obterDicionario } from "@/i18n/servidor";
import { Cabecalho } from "@/components/Cabecalho";
import { etiquetasDaAtividade } from "@/lib/atividades/modelo";
import { exigirPapel } from "@/lib/perfil";
import { contarSemCorrecao } from "@/lib/avisos/contar";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import { duplicarAtividade } from "./actions";
import { BotaoNovaAtividade } from "./novo-botao";

export default async function AtividadesProfessor({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams;
  const professor = await exigirPapel("professor");
  const d = await obterDicionario();
  const t = d.editorAtividade;
  const supabase = await criarClienteServidor();
  const { data: atividades, error } = await supabase
    .from("atividade")
    .select("id, titulo, nivel, categoria, materia, idioma_ensinado, publicada, publica, exercicio(count), atividade_turma(turma(nome)), duvida(resposta), producao(id, correcao(producao_id))")
    .eq("professor_id", professor.id)
    .order("atualizada_em", { ascending: false });

  return (
    <>
      <Cabecalho />
      <main className="mx-auto w-full max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-extrabold tracking-tight">{t.titulo}</h1>
          <div className="flex items-center gap-4">
            <Link href="/biblioteca" className="text-sm font-bold text-primaria hover:underline">
              {t.bibliotecaPublica}
            </Link>
            <BotaoNovaAtividade rotulo={t.nova} />
          </div>
        </div>

        {error ? (
          <p role="alert" className="mt-8 rounded-xl bg-aviso-fundo px-3.5 py-2.5 text-sm text-aviso">
            {t.semTabelas}{" "}
            <code className="font-bold">supabase/migrations/0002_atividades.sql</code>.
          </p>
        ) : erro === "criar" ? (
          <p role="alert" className="mt-8 rounded-xl bg-erro-fundo px-3.5 py-2.5 text-sm text-erro">
            {t.erroCriar}
          </p>
        ) : erro === "duplicar" ? (
          <p role="alert" className="mt-8 rounded-xl bg-erro-fundo px-3.5 py-2.5 text-sm text-erro">
            {t.erroDuplicar}
          </p>
        ) : null}

        {atividades && atividades.length > 0 ? (
          <ul className="mt-8 space-y-3">
            {atividades.map((a) => {
              const turmas = a.atividade_turma.flatMap((t) => {
                const turma = t.turma as unknown as { nome: string } | null;
                return turma ? [turma.nome] : [];
              });
              const total = a.exercicio[0]?.count ?? 0;
              return (
                <li key={a.id} className="rounded-2xl border border-linha p-5 transition-colors hover:border-primaria">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <Link href={`/professor/atividades/${a.id}`} className="min-w-0 flex-1">
                      <span className="block font-bold">{a.titulo}</span>
                      <span className="mt-1 block text-sm text-tinta-suave">
                        {etiquetasDaAtividade(a, d.rotulos, d.linguas.nomes).join(" · ")} ·{" "}
                        {total === 1 ? t.exercicio1 : fmt(t.exerciciosN, { n: total })}
                      </span>
                    </Link>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${a.publicada ? "bg-certo-fundo text-certo" : "bg-suave text-tinta-suave"}`}
                    >
                      {a.publicada ? (a.publica ? t.publicadaPublica : t.publicada) : t.rascunho}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                    <span className="text-tinta-suave">{turmas.length > 0 ? turmas.join(", ") : t.semTurma}</span>
                    <Link href={`/professor/atividades/${a.id}`} className="font-bold text-primaria hover:underline">
                      {t.editar}
                    </Link>
                    <form action={duplicarAtividade}>
                      <input type="hidden" name="id" value={a.id} />
                      <button type="submit" className="font-bold text-primaria hover:underline" title={t.duplicarTitulo}>
                        {t.duplicar}
                      </button>
                    </form>
                    {a.publicada && (
                      <Link href={`/professor/atividades/${a.id}/respostas`} className="font-bold text-primaria hover:underline">
                        {t.respostas}
                      </Link>
                    )}
                    {(() => {
                      const abertas = ((a.duvida ?? []) as { resposta: string | null }[]).filter((dv) => !dv.resposta).length;
                      return abertas > 0 ? (
                        <Link
                          href={`/professor/atividades/${a.id}/respostas#duvidas`}
                          className="rounded-full bg-aviso-fundo px-2.5 py-0.5 text-xs font-bold text-aviso"
                        >
                          {abertas === 1 ? t.duvida1 : fmt(t.duvidasN, { n: abertas })}
                        </Link>
                      ) : null;
                    })()}
                    {(() => {
                      const paraCorrigir = contarSemCorrecao((a.producao ?? []) as { correcao: unknown }[]);
                      return paraCorrigir > 0 ? (
                        <Link
                          href={`/professor/atividades/${a.id}/producoes`}
                          className="rounded-full bg-primaria-suave px-2.5 py-0.5 text-xs font-bold text-primaria"
                        >
                          {paraCorrigir === 1 ? t.corrigir1 : fmt(t.corrigirN, { n: paraCorrigir })}
                        </Link>
                      ) : null;
                    })()}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-8 rounded-2xl border-2 border-dashed border-linha p-8 text-center">
            <p className="font-bold">{t.nenhuma}</p>
            <p className="mt-1 text-sm text-tinta-suave">
              {t.nenhumaTexto}
            </p>
          </div>
        )}
      </main>
    </>
  );
}
