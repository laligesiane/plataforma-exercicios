export const idiomas = {
  pt: "Português",
  es: "Espanhol",
  en: "Inglês",
  fr: "Francês",
  it: "Italiano",
  de: "Alemão",
} as const;

export type Idioma = keyof typeof idiomas;

export function ehIdioma(valor: string): valor is Idioma {
  return valor in idiomas;
}

/** Nome do idioma; `nomes` traz os nomes no idioma do site (padrão: português). */
export function nomeIdioma(codigo: string, nomes: Record<Idioma, string> = idiomas) {
  return ehIdioma(codigo) ? nomes[codigo] : codigo;
}

/** Nome de idioma no meio da frase: minúsculo em português e espanhol, maiúsculo em inglês. */
export function idiomaNaFrase(nome: string, idiomaDoSite: string) {
  return idiomaDoSite === "en" ? nome : nome.toLowerCase();
}

const semAcento = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** Nomes que o professor costuma digitar para cada idioma (sem acento, minúsculos). */
const apelidos: Record<string, Idioma> = {
  espanhol: "es",
  castelhano: "es",
  espanol: "es",
  ingles: "en",
  english: "en",
  frances: "fr",
  italiano: "it",
  alemao: "de",
};

/**
 * Quando o professor escolhe "Uma matéria" e escreve o nome de um idioma ("Inglês 9º ano"), devolve o código dele,
 * para sugerir "Um idioma" (que traz o áudio no idioma e os níveis A1 a C2). Português fica de fora: para
 * brasileiros, é matéria da escola.
 */
export function idiomaNaMateria(materia: string): Idioma | null {
  const primeira = semAcento(materia).split(/[\s,.;:/()-]+/)[0] ?? "";
  return apelidos[primeira] ?? null;
}
