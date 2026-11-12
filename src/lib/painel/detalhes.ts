import { descreverTurma } from "../turmas";
import { nomeIdioma } from "../idiomas";

/** Contagem embutida do PostgREST: `turma_aluno(count)` volta como `[{ count: 3 }]`. */
export type Contagem = { count: number }[] | null | undefined;

export function total(c: Contagem): number {
  return c?.[0]?.count ?? 0;
}

/** O PostgREST devolve o professor embutido como objeto (ou lista, conforme a relação). */
export type Embutido = { nome: string | null } | { nome: string | null }[] | null | undefined;

export function nomeEmbutido(p: Embutido): string {
  const um = Array.isArray(p) ? p[0] : p;
  return um?.nome?.trim() || "Sem nome";
}

export type LinhaTurma = {
  id: string;
  professor_id: string;
  nome: string;
  materia: string | null;
  idioma_ensinado: string | null;
  idioma_instrucao: string | null;
  nivel?: string | null;
  criada_em: string;
  professor: Embutido;
  turma_aluno: Contagem;
  atividade_turma: Contagem;
};

export type LinhaAtividade = {
  id: string;
  titulo: string;
  materia: string | null;
  idioma_ensinado: string | null;
  publicada: boolean;
  publica: boolean;
  prazo: string | null;
  criada_em: string;
  professor: Embutido;
  exercicio: Contagem;
  atividade_turma: Contagem;
};

/** Matéria da atividade: o que o professor escreveu, ou o idioma ensinado. */
export function materiaDaAtividade(a: Pick<LinhaAtividade, "materia" | "idioma_ensinado">): string {
  const materia = a.materia?.trim();
  if (materia) return materia;
  return a.idioma_ensinado ? nomeIdioma(a.idioma_ensinado) : "";
}

/** Assunto da turma sem o nível, para agrupar ("Espanhol", "Matemática"). */
export function assuntoDaTurma(t: Pick<LinhaTurma, "materia" | "idioma_ensinado">): string {
  const materia = t.materia?.trim();
  if (materia) return materia;
  return t.idioma_ensinado ? nomeIdioma(t.idioma_ensinado) : "Sem matéria";
}

/** Os assuntos mais comuns, do maior para o menor (empate: ordem alfabética). */
export function maisComuns(valores: string[], limite = 6): { nome: string; total: number }[] {
  const contagem = new Map<string, number>();
  for (const v of valores) {
    if (!v) continue;
    // Agrupa "matemática" e "Matemática" juntos, mostrando a primeira grafia que apareceu.
    const chave = [...contagem.keys()].find((k) => k.toLocaleLowerCase("pt-BR") === v.toLocaleLowerCase("pt-BR")) ?? v;
    contagem.set(chave, (contagem.get(chave) ?? 0) + 1);
  }
  return [...contagem.entries()]
    .map(([nome, total]) => ({ nome, total }))
    .sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome, "pt-BR"))
    .slice(0, limite);
}

export function resumoTurmas(turmas: LinhaTurma[], desde7: string) {
  const alunos = turmas.map((t) => total(t.turma_aluno));
  const somaAlunos = alunos.reduce((s, n) => s + n, 0);
  return {
    total: turmas.length,
    novas7: turmas.filter((t) => t.criada_em >= desde7).length,
    semAlunos: alunos.filter((n) => n === 0).length,
    semAtividades: turmas.filter((t) => total(t.atividade_turma) === 0).length,
    mediaAlunos: turmas.length ? somaAlunos / turmas.length : 0,
    deIdioma: turmas.filter((t) => !t.materia?.trim() && t.idioma_ensinado).length,
    professores: new Set(turmas.map((t) => t.professor_id)).size,
    assuntos: maisComuns(turmas.map(assuntoDaTurma)),
  };
}

export function resumoAtividades(atividades: LinhaAtividade[], entregasPorAtividade: Map<string, number>, desde7: string) {
  return {
    total: atividades.length,
    novas7: atividades.filter((a) => a.criada_em >= desde7).length,
    rascunhos: atividades.filter((a) => !a.publicada).length,
    naBiblioteca: atividades.filter((a) => a.publicada && a.publica).length,
    comPrazo: atividades.filter((a) => a.prazo).length,
    publicadasSemEntrega: atividades.filter((a) => a.publicada && !entregasPorAtividade.get(a.id)).length,
    assuntos: maisComuns(atividades.map(materiaDaAtividade).filter(Boolean)),
  };
}

/** Quantas entregas cada atividade recebeu. */
export function contarPor(ids: string[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const id of ids) m.set(id, (m.get(id) ?? 0) + 1);
  return m;
}

/** Situação da atividade em palavras. */
export function situacaoAtividade(a: Pick<LinhaAtividade, "publicada" | "publica">): string {
  if (!a.publicada) return "Rascunho";
  return a.publica ? "Publicada e na biblioteca" : "Publicada";
}

export function descricaoTurma(t: LinhaTurma): string {
  return descreverTurma(t) || "Sem matéria";
}
