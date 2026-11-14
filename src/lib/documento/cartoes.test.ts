import { describe, expect, it } from "vitest";
import type { Documento } from ".";
import { cartoesDoDocumento, termoBom } from "./cartoes";

const t = (text: string, negrito = false) => ({ type: "text" as const, text, ...(negrito ? { marks: [{ type: "bold" as const }] } : {}) });
const p = (...content: ReturnType<typeof t>[]) => ({ type: "paragraph" as const, content });

const doc: Documento = {
  type: "doc",
  content: [
    p(t("Introdução sem título.")),
    { type: "heading", attrs: { level: 2 }, content: [t("Pretérito imperfeito")] },
    p(t("Usamos para "), t("hábitos no passado", true), t(".")),
    { type: "bulletList", content: [{ type: "listItem", content: [p(t("iba, comía"))] }] },
    { type: "heading", attrs: { level: 3 }, content: [t("Vazio")] },
    { type: "heading", attrs: { level: 2 }, content: [t("Indefinido:")] },
    p(t("Ação "), t("pontual", true), t(" e terminada.")),
  ],
};

describe("cartões do resumo", () => {
  const cartoes = cartoesDoDocumento(doc);

  it("título vira frente e o texto abaixo vira verso", () => {
    expect(cartoes[0]).toMatchObject({ frente: "Pretérito imperfeito", verso: "Usamos para hábitos no passado.\niba, comía" });
    expect(cartoes.find((c) => c.frente === "Indefinido")?.verso).toBe("Ação pontual e terminada.");
  });

  it("título sem texto embaixo não vira cartão", () => {
    expect(cartoes.some((c) => c.frente === "Vazio")).toBe(false);
  });

  it("negrito vira cartão com a frase", () => {
    expect(cartoes.find((c) => c.frente === "hábitos no passado")?.verso).toBe("Usamos para hábitos no passado.");
    expect(cartoes.find((c) => c.frente === "pontual")).toBeTruthy();
  });

  it("tira a numeração dos títulos", () => {
    const numerado: Documento = {
      type: "doc",
      content: [
        { type: "heading", attrs: { level: 2 }, content: [t("2. Aprendizado de máquina")] },
        p(t("Parte de exemplos.")),
        { type: "heading", attrs: { level: 2 }, content: [t("Civil: regras")] },
        p(t("Normas da vida privada.")),
        { type: "heading", attrs: { level: 3 }, content: [t("2.1) Indução")] },
        p(t("Parte de casos.")),
        { type: "heading", attrs: { level: 3 }, content: [t("III - Dedução")] },
        p(t("Parte da regra.")),
        { type: "heading", attrs: { level: 3 }, content: [t("4 Abdução")] },
        p(t("Parte do efeito.")),
        { type: "heading", attrs: { level: 3 }, content: [t("5G")] },
        p(t("Normas da vida privada.")),
      ],
    };
    expect(cartoesDoDocumento(numerado).map((c) => c.frente)).toEqual(["Aprendizado de máquina", "Civil: regras", "Indução", "Dedução", "Abdução", "5G"]);
  });

  it("descarta negritos fracos e mantém termos de verdade", () => {
    expect(["avaliar", "definir", "não", "de", "mais"].filter(termoBom)).toEqual([]);
    expect(["fotossíntese", "celular", "nuclear", "mulher", "Turing", "IA", "aprendizado de máquina", "osmose"].every(termoBom)).toBe(true);
  });

  it("negrito que abre definição vira termo e explicação; no meio da frase vira lacuna", () => {
    const d: Documento = {
      type: "doc",
      content: [
        p(t("Indução", true), t(" é o raciocínio que vai dos casos à regra. Depois testa.")),
        p(t("A partir dela, o algoritmo cria uma regra capaz de "), t("classificar dados novos", true), t(", que ele não viu.")),
      ],
    };
    const [def, lac] = cartoesDoDocumento(d);
    expect(def).toMatchObject({ tipo: "definicao", frente: "Indução", verso: "O raciocínio que vai dos casos à regra." });
    expect(lac).toMatchObject({ tipo: "lacuna", frente: "classificar dados novos" });
    expect(lac.frase).toContain("classificar dados novos");
  });
});

describe("cartões de texto simples (sem títulos nem negrito)", () => {
  const simples: Documento = {
    type: "doc",
    content: [
      p(t("A fotossíntese é o processo em que as plantas produzem o próprio alimento usando a luz do sol.")),
      p(t("Mitose: divisão celular que gera duas células iguais.")),
      p(t("Ser - to be")),
      p(t("Exemplo: as folhas verdes.")),
      p(t("Ela acontece principalmente nas folhas.")),
      p(t("A Revolução Francesa começou em 1789 e mudou a política da Europa.")),
      p(t("Os cloroplastos guardam a clorofila, que absorve a energia luminosa.")),
    ],
  };
  const cartoes = cartoesDoDocumento(simples);

  it("frases que definem viram termo e explicação", () => {
    expect(cartoes.find((c) => c.frente === "Fotossíntese")).toMatchObject({
      tipo: "definicao",
      verso: "O processo em que as plantas produzem o próprio alimento usando a luz do sol.",
    });
    expect(cartoes.find((c) => c.frente === "Mitose")?.tipo).toBe("definicao");
    expect(cartoes.find((c) => c.frente === "Ser")?.verso).toBe("To be");
  });

  it("avisos e pronomes não viram termo", () => {
    expect(cartoes.some((c) => c.frente === "Exemplo" || c.frente === "Ela")).toBe(false);
  });

  it("as outras frases viram lacunas com a palavra mais importante", () => {
    const revolucao = cartoes.find((c) => c.frase?.startsWith("A Revolução"));
    expect(revolucao).toMatchObject({ tipo: "lacuna", frente: "Revolução Francesa" });
    const cloro = cartoes.find((c) => c.frase?.startsWith("Os cloroplastos"));
    expect(cloro?.tipo).toBe("lacuna");
    expect(cloro?.frase).toContain(cloro!.frente);
  });

  it("texto simples dá para todos os jogos", async () => {
    const { jogos, cartoesUteis } = await import("./jogos");
    for (const j of jogos) expect(cartoesUteis(j.modo, cartoes), j.modo).toBeGreaterThanOrEqual(j.minimo);
  });

  it("resumo bem estruturado não ganha cartões de frases", () => {
    const termos = Array.from({ length: 10 }, (_, i) => p(t(`Termo${i}`, true), t(` é uma explicação comprida número ${i}.`)));
    const estruturado = cartoesDoDocumento({ type: "doc", content: [...termos, p(t("A Revolução Francesa começou em 1789 e mudou tudo."))] });
    expect(estruturado.some((c) => c.frase?.startsWith("A Revolução"))).toBe(false);
  });
});

describe("poema e frases com quebra de linha (Shift+Enter)", () => {
  const hb = { type: "hardBreak" as const };
  const linhas = (...ls: string[]) => ({
    type: "paragraph" as const,
    content: ls.flatMap((l, i) => (i === 0 ? [t(l)] : [hb, t(l)])),
  });
  const poema: Documento = {
    type: "doc",
    content: [
      linhas(
        "Se você pensa que é um derrotado,",
        "você será derrotado.",
        "Se não pensar “quero a qualquer custo!”",
        "Não conseguirá nada.",
        "Mesmo que você queira vencer,",
        "mas pensa que não vai conseguir,",
        "a vitória não sorrirá para você.",
      ),
      linhas(
        "Se você fizer as coisas pela metade,",
        "você será fracassado.",
        "Nós descobrimos neste mundo",
        "que o sucesso começa pela intenção da gente",
        "e tudo se determina pelo nosso espírito.",
      ),
    ],
  } as Documento;
  const cartoes = cartoesDoDocumento(poema);

  it("não corta a frase no \"é\" quando não é uma definição", () => {
    expect(cartoes.some((c) => c.tipo === "definicao")).toBe(false);
    expect(cartoes.some((c) => /pensa que$/i.test(c.frente))).toBe(false);
  });

  it("as linhas não grudam e cada verso fica na frase inteira", () => {
    for (const c of cartoes) {
      expect(c.verso).not.toMatch(/[,.!?”][\p{L}]/u);
      expect(c.frase).toBe(c.verso);
    }
    expect(cartoes.map((c) => c.frase)).toContain("Se você pensa que é um derrotado, você será derrotado.");
    expect(cartoes.map((c) => c.frase)).toContain("Mesmo que você queira vencer, mas pensa que não vai conseguir, a vitória não sorrirá para você.");
  });

  it("não esconde um \"Não\" que começa a frase depois das aspas", () => {
    expect(cartoes.some((c) => c.frente === "Não")).toBe(false);
  });

  it("dá cartões para os jogos", () => {
    expect(cartoes.length).toBeGreaterThanOrEqual(4);
  });

  it("lista de vocabulário em linhas continua separada", () => {
    const vocab = cartoesDoDocumento({ type: "doc", content: [linhas("Hola - olá", "Gracias - obrigado", "Adiós - tchau")] } as Documento);
    expect(vocab.map((c) => [c.frente, c.verso])).toEqual([
      ["Hola", "Olá"],
      ["Gracias", "Obrigado"],
      ["Adiós", "Tchau"],
    ]);
  });
});
