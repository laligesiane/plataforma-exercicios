import { fmt } from "@/i18n/config";
import { obterDicionario } from "@/i18n/servidor";
import Link from "next/link";
import { Icone } from "@/components/jogos/Icones";
import { etiquetasDaAtividade } from "@/lib/atividades/modelo";
import { rotuloPrazo } from "@/lib/parafazer";

export type AtividadeDaTurma = {
  id: string;
  titulo: string;
  nivel: string;
  categoria: string;
  prazo: string | null;
  enviada: boolean;
  liberada: boolean;
};

/** Cartões das atividades de uma turma (página Atividades e página da turma). */
export async function ListaAtividadesTurma({
  atividades,
  trilha,
  respondidos,
  hoje,
}: {
  atividades: AtividadeDaTurma[];
  trilha: boolean;
  respondidos: Map<string, Set<string>>;
  hoje: string;
}) {
  const d = await obterDicionario();
  const tx = d.minhasAtividades;
  return (
    <>
      {atividades.length > 0 ? (
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {atividades.map((a, i) => {
            const feitos = respondidos.get(a.id)?.size ?? 0;
            const prazo = a.enviada ? null : rotuloPrazo(a.prazo, hoje, d.datas);
            if (!a.liberada) {
              return (
                <li key={a.id}>
                  <div className="h-full rounded-2xl border border-dashed border-linha p-5 text-tinta-suave" aria-label={fmt(tx.bloqueada, { titulo: a.titulo })}>
                    <span className="block font-bold">
                      {i + 1}. {a.titulo}
                    </span>
                    <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-suave px-3 py-1 text-xs font-bold">
                      <Icone nome="cadeado" className="size-3.5" />
                      {tx.abreDepois}
                    </span>
                  </div>
                </li>
              );
            }
            return (
              <li key={a.id}>
                <Link
                  href={`/atividades/${a.id}`}
                  className="block h-full rounded-2xl border border-linha p-5 transition-colors hover:border-primaria"
                >
                  <span className="block font-bold">
                    {trilha ? `${i + 1}. ` : ""}
                    {a.titulo}
                  </span>
                  <span className="mt-1 block text-sm text-tinta-suave">{etiquetasDaAtividade(a, d.rotulos, d.linguas.nomes).join(" · ")}</span>
                  <span
                    className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${feitos > 0 ? "bg-suave text-tinta-suave" : "bg-primaria-suave text-primaria"}`}
                  >
                    {a.enviada ? (
                      <>
                        <Icone nome="certo" className="size-3.5" />
                        {tx.enviada}
                      </>
                    ) : feitos > 0 ? (
                      feitos === 1 ? tx.comecada1 : fmt(tx.comecadaN, { n: feitos })
                    ) : (
                      tx.nova
                    )}
                  </span>
                  {prazo && (
                    <span
                      className={`mt-3 ml-2 inline-flex rounded-full px-3 py-1 text-xs font-bold ${prazo.atrasado ? "bg-erro-fundo text-erro" : "bg-suave text-tinta-suave"}`}
                    >
                      {prazo.texto}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-3 rounded-2xl border border-dashed border-linha p-5 text-sm text-tinta-suave">
          {tx.nenhumaPublicada}
        </p>
      )}
    </>
  );
}
