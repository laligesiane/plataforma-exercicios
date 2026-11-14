import type { Documento, No } from ".";

/**
 * De onde o cartão veio:
 * - "titulo": um título e o texto embaixo dele;
 * - "definicao": um negrito que abre uma definição ("**Indução** é ...", "**Indução**: ...");
 * - "lacuna": um negrito no meio de uma frase. Não é termo e explicação: serve para completar a frase.
 * Nos negritos, "frase" guarda a frase inteira em que o termo aparece.
 */
export type Cartao = { id: string; frente: string; verso: string; tipo: "titulo" | "definicao" | "lacuna"; frase?: string };

/** Quantos cartões entram numa rodada, para o estudo não ficar maçante. */
export const CARTOES_POR_RODADA = 10;

const LIMITE_VERSO = 400;

// Quebra de linha (Shift+Enter, versos de poema) vira "\n": sem isso as linhas grudavam ("derrotado,você").
const textoDe = (no: No): string =>
  no.type === "text"
    ? no.text
    : no.type === "hardBreak"
      ? "\n"
      : (no.content ?? []).map(textoDe).join(no.type === "bulletList" || no.type === "orderedList" ? "\n" : "");

/** Limpa os espaços e, se passar do limite, corta no fim de uma frase, para não ficar frase pela metade. */
const encurtar = (t: string) => {
  const limpo = t.replace(/[ \t]+/g, " ").replace(/\n{2,}/g, "\n").trim();
  if (limpo.length <= LIMITE_VERSO) return limpo;
  const corte = limpo.slice(0, LIMITE_VERSO);
  const fim = Math.max(...[". ", "! ", "? ", ".\n", "!\n", "?\n", "\n"].map((s) => corte.lastIndexOf(s)));
  return fim > 0 ? corte.slice(0, fim + 1).trim() : `${corte.slice(0, LIMITE_VERSO - 1).trimEnd()}…`;
};

/** Palavrinhas soltas que não fazem um bom cartão quando aparecem sozinhas em negrito. */
const PALAVRAS_FRACAS = new Set(
  "a o as os um uma uns umas de da do das dos em no na nos nas e ou mas que se por para com sem não sim é são foi ser ter isso isto esse essa este esta muito mais menos também já ainda sempre nunca todo toda todos todas cada".split(" "),
);

const SUBSTANTIVOS_EM_R = new Set("mulher colher prazer poder dever ser saber talher alter elixir faquir nadir".split(" "));

/**
 * Um negrito vira cartão só se for um termo de verdade: nem curto demais, nem comprido demais,
 * e não uma palavra solta qualquer, como um verbo no infinitivo ("avaliar") ou um "não".
 * Termos com mais de uma palavra, siglas e nomes com maiúscula sempre passam.
 */
export function termoBom(termo: string): boolean {
  const t = termo.trim().replace(/[.,;:!?]+$/, "");
  if (t.length < 2 || t.length > 80) return false;
  if (/\s/.test(t)) return true;
  if (/^\p{Lu}/u.test(t) || /\d/.test(t)) return true;
  const minusculo = t.toLowerCase();
  if (PALAVRAS_FRACAS.has(minusculo) || minusculo.length < 4) return false;
  // Verbo solto no infinitivo (avaliar, fazer, definir, pôr) quase nunca é o conceito que se quer estudar.
  // Ficam de fora os substantivos e adjetivos comuns com a mesma terminação (celular, nuclear, mulher...).
  if (/(ar|er|ir)$/.test(minusculo) && !/(ular|olar|lear|unar|gar|mar)$/.test(minusculo) && !SUBSTANTIVOS_EM_R.has(minusculo)) return false;
  return true;
}

/** A frase do parágrafo em que o termo aparece (ou o parágrafo inteiro, se não achar). */
export function fraseCom(texto: string, termo: string): string {
  const frases = texto.split(/(?<=[.!?…])\s+|\n+/);
  return (frases.find((f) => f.toLowerCase().includes(termo.toLowerCase())) ?? texto).trim();
}

const escaparRegex = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Se a frase começa pelo termo e logo define ("Indução é ...", "Indução: ...", "Indução – ..."),
 * devolve só a explicação, com a primeira letra maiúscula. Senão, nada.
 */
export function definicaoDe(frase: string, termo: string): string | null {
  const m = frase
    .trim()
    .match(new RegExp(`^${escaparRegex(termo)}\\s*(?:[:–—-]|,?\\s*(?:é|são|significa|consiste em|refere-se a|representa)(?=\\s))\\s*(.{8,})$`, "iu"));
  if (!m) return null;
  const resto = m[1].trim();
  return resto.charAt(0).toLocaleUpperCase() + resto.slice(1);
}

/**
 * Cartões de estudo montados do próprio resumo, sem IA:
 * - cada título ou subtítulo vira a frente, e o texto logo abaixo dele vira o verso;
 * - cada trecho em negrito vira a frente, e a frase (ou item de lista) em que ele está vira o verso.
 */
export function cartoesDoDocumento(doc: Documento): Cartao[] {
  const cartoes: Cartao[] = [];
  const frentes = new Set<string>();
  const adicionar = (frente: string, verso: string, tipo: Cartao["tipo"], frase?: string) => {
    // Tira a numeração dos títulos ("2. Indução", "II - Indução") e os dois-pontos do fim.
    const f = frente
      .trim()
      .replace(/^\d+(\.\d+)*(\s*[.)\-–]\s*|\s+)(?=\p{L})/u, "")
      .replace(/^[IVX]{1,4}\s*[.)\-–]\s+/, "")
      .replace(/[:：]\s*$/, "");
    const v = encurtar(verso);
    const chave = f.toLowerCase();
    if (!f || !v || v.toLowerCase() === chave || frentes.has(chave)) return;
    frentes.add(chave);
    cartoes.push({ id: `c${cartoes.length + 1}`, frente: f, verso: v, tipo, ...(frase ? { frase: encurtar(frase) } : {}) });
  };

  // Títulos: junta o que vem até o próximo título.
  let titulo: string | null = null;
  let corpo: string[] = [];
  const fecharTitulo = () => {
    if (titulo) adicionar(titulo, corpo.join("\n"), "titulo");
    titulo = null;
    corpo = [];
  };
  for (const no of doc.content) {
    if (no.type === "heading") {
      fecharTitulo();
      titulo = textoDe(no);
    } else if (titulo && no.type !== "horizontalRule") {
      corpo.push(textoDe(no));
    }
  }
  fecharTitulo();

  // Negritos: se abrem uma definição, viram termo e explicação; se estão no meio da frase, viram lacuna.
  const visitar = (no: No) => {
    if (no.type === "paragraph" || no.type === "listItem") {
      const filhos = no.content ?? [];
      const texto = textoDe(no);
      for (const f of filhos) {
        if (f.type === "text" && f.marks?.some((m) => m.type === "bold")) {
          const termo = f.text.trim();
          if (!termoBom(termo)) continue;
          const frase = fraseCom(texto, termo);
          const definicao = definicaoDe(frase, termo);
          if (definicao) adicionar(termo, definicao, "definicao", frase);
          else adicionar(termo, frase, "lacuna", frase);
        }
      }
      if (no.type === "listItem") filhos.forEach(visitar);
      return;
    }
    if (no.type !== "text") (no.content ?? []).forEach(visitar);
  };
  doc.content.forEach(visitar);

  // Texto simples, sem títulos nem negrito (ou com poucos): os cartões saem das próprias frases.
  if (cartoes.length < MINIMO_ANTES_DO_TEXTO) {
    for (const paragrafo of paragrafosDe(doc.content)) {
      for (const frase of frasesDe(paragrafo)) {
        const def = definicaoSimples(frase);
        if (def) {
          adicionar(def.termo, def.explicacao, "definicao", frase);
          continue;
        }
        const chave = palavraChave(frase);
        if (chave) adicionar(chave, frase, "lacuna", frase);
      }
    }
  }

  return cartoes;
}

/** Abaixo disso, o resumo tem pouca estrutura (títulos e negritos) e os jogos também usam as frases do texto. */
const MINIMO_ANTES_DO_TEXTO = CARTOES_POR_RODADA;

/** Todos os parágrafos, inclusive os de listas e citações, cada um como texto corrido. */
function paragrafosDe(nos: No[]): string[] {
  const saida: string[] = [];
  for (const no of nos) {
    if (no.type === "paragraph") saida.push(textoDe(no));
    else if (no.type !== "text" && no.type !== "heading") saida.push(...paragrafosDe(no.content ?? []));
  }
  return saida;
}

/**
 * As frases de um parágrafo. Antes de separar, junta as linhas que continuam a mesma frase
 * (verso que termina em vírgula, ou linha sem ponto final seguida de outra que começa com minúscula),
 * para um poema não virar pedaços de frase. Linhas soltas, como uma lista de vocabulário, continuam separadas.
 */
export function frasesDe(texto: string): string[] {
  const juntas: string[] = [];
  for (const linha of texto.split(/\n+/).map((l) => l.trim()).filter(Boolean)) {
    const anterior = juntas.at(-1);
    const continua = anterior !== undefined && (/[,;:–—-]$/.test(anterior) || (!/[.!?…"”»)]$/.test(anterior) && /^\p{Ll}/u.test(linha)));
    if (continua) juntas[juntas.length - 1] = `${anterior} ${linha}`;
    else juntas.push(linha);
  }
  return juntas
    .flatMap((l) => l.split(/(?<=[.!?…;]["”»')]?)\s+/))
    .map((f) => f.trim())
    .filter((f) => f.length >= 6 && f.length <= 320);
}

/** Artigos no começo do termo ("A fotossíntese é..." vira "Fotossíntese"). */
const ARTIGO_INICIAL = /^(?:o|a|os|as|um|uma|el|la|los|las|lo|the|an?)\s+/iu;

/** Frases que começam assim não dizem de quem estão falando, então não viram termo e explicação. */
const PRONOMES = new Set(
  "ele ela eles elas isso isto aquilo esse essa este esta esses essas estes estas aquele aquela nós eu você vocês ello ella ellos ellas esto eso aquello it this that these those he she they we there here".split(" "),
);

/** Palavras que abrem uma oração, e não um termo: "Se você pensa que é...", "Quando ... é", "Não é...". */
const INICIOS_DE_ORACAO = new Set(
  "se que quando porque pois como onde mas e ou nem não já também mesmo embora enquanto então assim aqui ali lá quem qual quais cada nunca sempre muito si cuando donde pero y o ni no aunque mientras entonces if when because as where but and or not also though while then".split(" "),
);

/** Pronome pessoal no meio do "termo" quer dizer que é um pedaço de frase ("Se você pensa que"). */
const PRONOMES_PESSOAIS = new Set("eu tu você vocês ele ela nós eles elas yo tú usted ustedes él ella nosotros ellos ellas i you he she we they".split(" "));

/** Termo de verdade não termina em palavrinha de ligação ("... pensa que", "... parte de"). */
const LIGACOES = new Set("que de da do das dos e ou a o as os em no na nos nas para por com se um uma ao à del la el los las y en con of to and or the an in on for with".split(" "));

/** "Exemplo: ...", "Atenção: ..." são avisos, não termos. */
const ROTULOS = new Set(
  "exemplo exemplos ex obs observação observações atenção nota dica importante lembre resumo conclusão ejemplo ejemplos nota consejo example examples note tip summary".split(" "),
);

/** "Hola significa olá": tradução curta também vale. */
const VERBOS_DE_TRADUCAO = "significa|quer dizer|means";

const VERBOS_DE_DEFINICAO = "é|são|significa|significam|consiste em|consistem em|refere-se a|representa|representam|corresponde a|es|son|consiste en|se refiere a|is|are|means|refers to";

/**
 * Definição escrita sem negrito: "Fotossíntese é ...", "Mitose: ...", "Ser – to be".
 * O termo tem de ser curto (até 6 palavras) para não pegar uma frase qualquer com "é" no meio.
 */
export function definicaoSimples(frase: string): { termo: string; explicacao: string } | null {
  const m =
    frase.match(/^([^:–—]{2,60}?)\s*[:–—]\s+(.{2,})$/u) ??
    frase.match(/^([^:–—]{2,60}?)\s+-\s+(.{2,})$/u) ??
    frase.match(new RegExp(`^([^,:;]{2,60}?),?\\s+(?:${VERBOS_DE_DEFINICAO})\\s+(.{8,})$`, "iu")) ??
    frase.match(new RegExp(`^([^,:;]{2,60}?)\\s+(?:${VERBOS_DE_TRADUCAO})\\s+(.{2,})$`, "iu"));
  if (!m) return null;
  const termo = m[1].trim().replace(ARTIGO_INICIAL, "").replace(/[.,;]+$/, "");
  const palavras = termo.split(/\s+/);
  const minusculas = palavras.map((p) => p.toLowerCase().replace(/[^\p{L}]/gu, ""));
  if (
    !termo ||
    palavras.length > 6 ||
    PRONOMES.has(minusculas[0]) ||
    INICIOS_DE_ORACAO.has(minusculas[0]) ||
    minusculas.some((p) => PRONOMES_PESSOAIS.has(p)) ||
    (palavras.length > 1 && LIGACOES.has(minusculas.at(-1) ?? "")) ||
    ROTULOS.has(termo.toLowerCase()) ||
    !termoBom(termo)
  )
    return null;
  const explicacao = m[2].trim();
  // Explicação que termina em vírgula é frase pela metade, não definição.
  if (/[,;:–—-]$/.test(explicacao)) return null;
  return {
    termo: termo.charAt(0).toLocaleUpperCase() + termo.slice(1),
    explicacao: explicacao.charAt(0).toLocaleUpperCase() + explicacao.slice(1),
  };
}

/**
 * A palavra que vai ficar escondida numa frase comum: de preferência um nome próprio ou uma data
 * no meio da frase; senão, a palavra mais longa que seja um termo de verdade.
 */
export function palavraChave(frase: string): string | null {
  const palavras = frase.match(/[\p{L}\d][\p{L}\d'-]*/gu) ?? [];
  if (palavras.length < 5) return null;
  const meio = palavras.slice(1);
  // Nome próprio: maiúscula no meio da frase, mas não um "Não" ou "Se" que começa outra frase depois de aspas.
  const nome = (p: string) =>
    /^\p{Lu}\p{Ll}/u.test(p) &&
    p.length >= 3 &&
    !PALAVRAS_FRACAS.has(p.toLowerCase()) &&
    !INICIOS_DE_ORACAO.has(p.toLowerCase()) &&
    !PRONOMES_PESSOAIS.has(p.toLowerCase());
  const i = meio.findIndex((p) => nome(p) || /^\d{3,4}$/.test(p));
  if (i >= 0) {
    // Nome com mais de uma palavra ("Minas Gerais", "Dom Pedro I") fica inteiro.
    let fim = i + 1;
    if (nome(meio[i])) while (fim < meio.length && (nome(meio[fim]) || /^[IVX]{1,4}$/.test(meio[fim]))) fim++;
    const trecho = meio.slice(i, fim).join(" ");
    if (frase.includes(trecho)) return trecho;
    return meio[i];
  }
  const candidatas = meio.filter((p) => p.length >= 6 && !/\d/.test(p) && termoBom(p));
  if (!candidatas.length) return null;
  return candidatas.reduce((a, b) => (b.length > a.length ? b : a));
}

/**
 * Os cartões de uma rodada: no máximo 10, misturando títulos e negritos para variar.
 * A rodada 0 pega os primeiros; as seguintes vão andando pela lista e dão a volta,
 * para quem estuda de novo ver cartões que ainda não viu.
 */
export function rodadaDeCartoes(cartoes: Cartao[], rodada = 0, maximo = CARTOES_POR_RODADA): Cartao[] {
  if (cartoes.length <= maximo) return cartoes;
  const titulos = cartoes.filter((c) => c.tipo === "titulo");
  const negritos = cartoes.filter((c) => c.tipo !== "titulo");
  const misturados: Cartao[] = [];
  for (let i = 0; i < Math.max(titulos.length, negritos.length); i++) {
    if (titulos[i]) misturados.push(titulos[i]);
    if (negritos[i]) misturados.push(negritos[i]);
  }
  const inicio = (rodada * maximo) % misturados.length;
  return Array.from({ length: maximo }, (_, i) => misturados[(inicio + i) % misturados.length]);
}

/** Quantas rodadas diferentes dá para fazer com esses cartões. */
export const totalDeRodadas = (cartoes: Cartao[], maximo = CARTOES_POR_RODADA) => Math.max(1, Math.ceil(cartoes.length / maximo));

/** Troca o termo da frente por "____" no verso, para a pista não entregar a resposta. */
export function esconderTermo(cartao: Pick<Cartao, "frente" | "verso">, lacuna = "____"): string {
  const termo = cartao.frente.trim();
  if (!termo) return cartao.verso;
  return cartao.verso.replace(new RegExp(escaparRegex(termo), "gi"), lacuna);
}
