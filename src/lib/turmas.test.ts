import { describe, expect, it } from "vitest";
import { descreverTurma } from "./turmas";

describe("descreverTurma", () => {
  it("usa a matéria quando há", () => {
    expect(descreverTurma({ materia: " Matemática ", idioma_ensinado: null, idioma_instrucao: null })).toBe("Matemática");
  });
  it("descreve turmas de idioma", () => {
    expect(descreverTurma({ materia: "", idioma_ensinado: "es", idioma_instrucao: "pt" })).toBe(
      "Espanhol explicado em português",
    );
  });
  it("turma antiga sem matéria continua igual", () => {
    expect(descreverTurma({ idioma_ensinado: "en", idioma_instrucao: "es" })).toBe("Inglês explicado em espanhol");
  });
});

describe("nível da turma de idioma", () => {
  it("aparece depois do idioma quando existe", () => {
    expect(descreverTurma({ idioma_ensinado: "es", idioma_instrucao: "pt", nivel: "A2" })).toBe("Espanhol explicado em português · A2");
    expect(descreverTurma({ idioma_ensinado: "es", idioma_instrucao: "pt", nivel: null })).toBe("Espanhol explicado em português");
    expect(descreverTurma({ materia: "Química", idioma_ensinado: null, idioma_instrucao: null, nivel: "B1" })).toBe("Química");
  });
});
