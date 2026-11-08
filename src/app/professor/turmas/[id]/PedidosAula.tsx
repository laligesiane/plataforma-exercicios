import { LANG_HTML, fmt } from "@/i18n/config";
import { obterDicionario, obterIdioma } from "@/i18n/servidor";
import { botaoPrimario, botaoSecundario } from "@/components/ui/estilos";
import { formatarData } from "@/lib/aulas";
import { aceitarPedido, recusarPedido } from "./actions-pedidos";

export type PedidoDaTurma = {
  id: string;
  data: string;
  hora: string | null;
  mensagem: string;
  perfil: { nome: string | null; email: string } | null;
};

/** Pedidos de aula pendentes dos alunos da turma, com Aceitar e Recusar. */
export async function PedidosAula({ pedidos, turmaId }: { pedidos: PedidoDaTurma[]; turmaId: string }) {
  if (pedidos.length === 0) return null;
  const [d, idioma] = await Promise.all([obterDicionario(), obterIdioma()]);
  const t = d.professor;

  return (
    <section className="mt-8 rounded-2xl border-2 border-primaria p-5 sm:p-6">
      <h2 className="text-lg font-bold">{t.pedidos}</h2>
      <p className="mt-1 text-sm text-tinta-suave">
        {t.pedidosTexto}
      </p>
      <ul className="mt-4 divide-y divide-linha">
        {pedidos.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <span>
              <span className="block font-bold">
                {p.hora ? fmt(d.datas.as, { data: formatarData(p.data, LANG_HTML[idioma]), hora: p.hora.slice(0, 5) }) : formatarData(p.data, LANG_HTML[idioma])}
              </span>
              <span className="text-sm text-tinta-suave">
                {p.perfil?.nome || p.perfil?.email || t.aluno}
                {p.mensagem && ` · ${p.mensagem}`}
              </span>
            </span>
            <span className="flex gap-2">
              <form action={recusarPedido}>
                <input type="hidden" name="id" value={p.id} />
                <input type="hidden" name="turma_id" value={turmaId} />
                <button type="submit" className={botaoSecundario}>
                  {t.recusar}
                </button>
              </form>
              <form action={aceitarPedido}>
                <input type="hidden" name="id" value={p.id} />
                <button type="submit" className={`${botaoPrimario} px-4 py-1.5 text-sm`}>
                  {t.aceitar}
                </button>
              </form>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
