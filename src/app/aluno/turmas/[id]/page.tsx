import { LANG_HTML } from "@/i18n/config";
import { obterDicionario, obterIdioma } from "@/i18n/servidor";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cabecalho } from "@/components/Cabecalho";
import { CartaoAula } from "@/components/CartaoAula";
import { HorariosTurma } from "@/components/HorariosTurma";
import { Abas } from "@/components/ui/Abas";
import { camposAula, hojeNoFuso, type Aula } from "@/lib/aulas";
import { camposResumo, tituloResumo, type Resumo } from "@/lib/resumos";
import { descreverTurma } from "@/lib/turmas";
import { estadoTrilha } from "@/lib/trilha";
import { exigirPapel } from "@/lib/perfil";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import { ListaAtividadesTurma, type AtividadeDaTurma } from "../ListaAtividades";

const ABAS = ["atividades", "resumos", "aulas"] as const;
type AbaTurma = (typeof ABAS)[number];

/** A turma do aluno num lugar só: atividades, resumos do professor e aulas, em abas. */
export default async function TurmaDoAluno({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ aba?: string }> }) {
  const [{ id }, { aba: abaPedida }] = await Promise.all([params, searchParams]);
  const aba: AbaTurma = (ABAS as readonly string[]).includes(abaPedida ?? "") ? (abaPedida as AbaTurma) : "atividades";
  const perfil = await exigirPapel("aluno");
  const [d, idioma] = await Promise.all([obterDicionario(), obterIdioma()]);
  const tx = d.turma;
  const formatoData = new Intl.DateTimeFormat(LANG_HTML[idioma], { day: "numeric", month: "short" });
  const supabase = await criarClienteServidor();

  const [{ data: turma }, { data: aulasDb }, { data: resumosDb }, { data: atribuicoes }, { data: respostas }, { data: envios }, { data: horarios }] =
    await Promise.all([
      supabase.from("turma").select("id, nome, trilha, materia, idioma_ensinado, idioma_instrucao, nivel").eq("id", id).maybeSingle(),
      supabase.from("aula").select(camposAula).eq("turma_id", id).order("data", { ascending: false }),
      supabase.from("resumo").select(camposResumo).eq("turma_id", id).order("atualizado_em", { ascending: false }),
      supabase
        .from("atividade_turma")
        .select("ordem, atividade(id, titulo, nivel, categoria, materia, idioma_ensinado, atualizada_em, prazo)")
        .eq("turma_id", id)
        .order("ordem"),
      supabase.from("resposta").select("atividade_id, item_id").eq("aluno_id", perfil.id),
      supabase.from("envio").select("atividade_id").eq("aluno_id", perfil.id),
      supabase.from("turma_horario").select("id, turma_id, dia_semana, hora_inicio, duracao_min, fuso").eq("turma_id", id),
    ]);
  if (!turma) notFound();

  const hoje = hojeNoFuso();
  const resumos = (resumosDb ?? []) as Resumo[];
  const aulas = ((aulasDb ?? []) as Aula[]).filter((a) => a.data <= hoje);

  // Rascunhos vêm como null pelo RLS e ficam de fora.
  type Bruta = Omit<AtividadeDaTurma, "enviada" | "liberada"> & { atualizada_em: string };
  const daTurma = (atribuicoes ?? []).flatMap((a) => (a.atividade ? [a.atividade as unknown as Bruta] : []));
  const atividades = estadoTrilha(
    turma.trilha ? daTurma : [...daTurma].sort((x, y) => y.atualizada_em.localeCompare(x.atualizada_em)),
    new Set((envios ?? []).map((e) => e.atividade_id as string)),
    Boolean(turma.trilha),
  );
  const respondidos = new Map<string, Set<string>>();
  for (const r of respostas ?? []) {
    if (!respondidos.has(r.atividade_id)) respondidos.set(r.atividade_id, new Set());
    respondidos.get(r.atividade_id)!.add(r.item_id);
  }

  const base = `/aluno/turmas/${turma.id}`;
  const abas = [
    { valor: "atividades", rotulo: tx.abaAtividades, href: base, contador: atividades.length },
    { valor: "resumos", rotulo: tx.abaResumos, href: `${base}?aba=resumos`, contador: resumos.length },
    { valor: "aulas", rotulo: tx.abaAulas, href: `${base}?aba=aulas`, contador: aulas.length },
  ];

  return (
    <>
      <Cabecalho />
      <main className="mx-auto w-full max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <Link href="/aluno/atividades" className="text-sm font-bold text-primaria hover:underline">
          ← {tx.voltarTurmas}
        </Link>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight">{turma.nome}</h1>
        <p className="mt-1 text-tinta-suave">{descreverTurma(turma, d.linguas, idioma)}</p>
        <div className="mt-3">
          <HorariosTurma horarios={horarios ?? []} nomeTurma={turma.nome} />
        </div>

        <Abas abas={abas} atual={aba} rotulo={turma.nome} />

        {aba === "atividades" && (
          <div className="mt-2">
            <ListaAtividadesTurma atividades={atividades} trilha={Boolean(turma.trilha)} respondidos={respondidos} hoje={hoje} />
          </div>
        )}

        {aba === "resumos" &&
          (resumos.length > 0 ? (
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {resumos.map((r) => (
                <li key={r.id} className="flex h-full flex-col rounded-2xl border border-linha p-5 transition-colors hover:border-primaria">
                  <Link href={`/aluno/resumos/${r.id}`} className="font-bold hover:text-primaria">
                    {tituloResumo(r)}
                  </Link>
                  <span className="mt-1 text-sm text-tinta-suave">{formatoData.format(new Date(r.atualizado_em))}</span>
                  <Link href={`/aluno/resumos/${r.id}/jogar`} className="mt-3 self-start text-sm font-bold text-primaria hover:underline">
                    {tx.jogarResumo}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 rounded-2xl border border-dashed border-linha p-5 text-sm text-tinta-suave">{tx.nenhumResumo}</p>
          ))}

        {aba === "aulas" &&
          (aulas.length > 0 ? (
            <div className="mt-5 space-y-4">
              {aulas.map((a, i) => (
                <CartaoAula
                  key={a.id}
                  aula={a}
                  destaque={i === 0 ? d.minhasAtividades.ultimaAula : undefined}
                  resumos={resumos
                    .filter((r) => r.aula_id === a.id)
                    .map((r) => ({ id: r.id, titulo: tituloResumo(r), href: `/aluno/resumos/${r.id}` }))}
                />
              ))}
            </div>
          ) : (
            <p className="mt-5 rounded-2xl border border-dashed border-linha p-5 text-sm text-tinta-suave">{tx.nenhumaAula}</p>
          ))}
      </main>
    </>
  );
}
