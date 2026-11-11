import { describe, expect, it } from "vitest";
import { contarAtividadesNovas, contarSemCorrecao } from "./contar";

describe("avisos do menu", () => {
  it("conta só atividades publicadas que o aluno ainda não abriu", () => {
    const atribuidas = [
      { id: "a", publicada: true },
      { id: "a", publicada: true }, // a mesma atividade em duas turmas conta uma vez
      { id: "b", publicada: true },
      { id: "c", publicada: true },
      { id: "d", publicada: false },
    ];
    expect(contarAtividadesNovas(atribuidas, new Set(["b"]), new Set(["c"]))).toBe(1);
  });

  it("conta produções sem correção", () => {
    expect(contarSemCorrecao([{ correcao: null }, { correcao: [] }, { correcao: { producao_id: "x" } }, { correcao: [{ producao_id: "y" }] }])).toBe(2);
  });
});
