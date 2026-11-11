/** Lista "Para fazer" do aluno: atividades das turmas ainda não enviadas e compromissos não feitos. */

import { fmt } from "../../i18n/config";
import { datasPt, type TextosDatas } from "../../i18n/dicionarios/datasPt";

export type Pendencia = {
  chave: string;
  origem: "atividade" | "compromisso";
  titulo: string;
  detalhe: string;
  /** "AAAA-MM-DD" ou null quando não tem prazo. */
  data: string | null;
  /** "prazo": entregar até a data (atividade, tarefa). "dia": acontece na data (prova, aula). */
  tipoData: TipoData;
  href: string;
};

export type TipoData = "prazo" | "dia";

export type AtividadeAluno = { id: string; titulo: string; prazo: string | null; turma: string };
export type CompromissoAluno = { id: string; titulo: string; data: string; feito: boolean; tipo: string; materia: string };

/** Com prazo primeiro (do mais próximo), depois as sem prazo. Atividades já enviadas e compromissos feitos ficam de fora. */
export function montarParaFazer(atividades: AtividadeAluno[], enviadas: Set<string>, compromissos: CompromissoAluno[], t: TextosDatas = datasPt): Pendencia[] {
  const lista: Pendencia[] = [
    ...atividades
      .filter((a) => !enviadas.has(a.id))
      .map((a) => ({
        chave: `a-${a.id}`,
        origem: "atividade" as const,
        titulo: a.titulo,
        detalhe: a.turma,
        data: a.prazo,
        tipoData: "prazo" as const,
        href: `/atividades/${a.id}`,
      })),
    ...compromissos
      .filter((c) => !c.feito)
      .map((c) => ({
        chave: `c-${c.id}`,
        origem: "compromisso" as const,
        titulo: c.titulo,
        detalhe: c.materia || t.minhaAgenda,
        data: c.data,
        tipoData: (c.tipo === "tarefa" ? "prazo" : "dia") as TipoData,
        href: "/aluno/agenda",
      })),
  ];
  return lista.sort((x, y) => {
    if (x.data && y.data) return x.data.localeCompare(y.data);
    if (x.data) return -1;
    if (y.data) return 1;
    return x.titulo.localeCompare(y.titulo);
  });
}

/** "Atrasada", "Hoje", "Amanhã" ou "Até 12/11" ("Dia 12/11" para prova e aula), conforme a data e hoje. */
export function rotuloPrazo(
  data: string | null,
  hoje: string,
  t: TextosDatas = datasPt,
  tipoData: TipoData = "prazo",
): { texto: string; atrasado: boolean } | null {
  if (!data) return null;
  if (data < hoje) return { texto: t.atrasada, atrasado: true };
  if (data === hoje) return { texto: t.hoje, atrasado: false };
  const [a, m, d] = hoje.split("-").map(Number);
  const amanha = new Date(Date.UTC(a, m - 1, d + 1)).toISOString().slice(0, 10);
  if (data === amanha) return { texto: t.amanha, atrasado: false };
  const [, mm, dd] = data.split("-");
  return { texto: fmt(tipoData === "dia" ? t.diaData : t.ateData, { data: `${dd}/${mm}` }), atrasado: false };
}
