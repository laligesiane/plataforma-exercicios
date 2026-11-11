import { fmt } from "../i18n/config";
import { idiomaNaFrase, idiomas, nomeIdioma, type Idioma } from "./idiomas";

export type TextosLinguas = { nomes: Record<Idioma, string>; explicadoEm: string };
const linguasPt: TextosLinguas = { nomes: idiomas, explicadoEm: "{idioma} explicado em {instrucao}" };

export type DadosTurma = { materia?: string | null; idioma_ensinado: string | null; idioma_instrucao: string | null; nivel?: string | null };

/** "Matemática" para outras matérias; "Espanhol explicado em português · A2" para idiomas (o nível só quando a turma tem). */
export function descreverTurma(t: DadosTurma, tx: TextosLinguas = linguasPt, idiomaDoSite = "pt") {
  const materia = t.materia?.trim();
  if (materia) return materia;
  if (t.idioma_ensinado && t.idioma_instrucao) {
    const texto = fmt(tx.explicadoEm, {
      idioma: nomeIdioma(t.idioma_ensinado, tx.nomes),
      instrucao: idiomaNaFrase(nomeIdioma(t.idioma_instrucao, tx.nomes), idiomaDoSite),
    });
    return t.nivel ? `${texto} · ${t.nivel}` : texto;
  }
  return "";
}

export const sugestoesMateria = [
  "Matemática",
  "Português",
  "Redação",
  "História",
  "Geografia",
  "Biologia",
  "Química",
  "Física",
  "Direito",
  "Música",
  "Violão",
  "Programação",
];
