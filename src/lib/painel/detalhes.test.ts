import { describe, expect, it } from "vitest";
import {
  assuntoDaTurma,
  contarPor,
  descricaoTurma,
  maisComuns,
  materiaDaAtividade,
  nomeEmbutido,
  resumoAtividades,
  resumoTurmas,
  situacaoAtividade,
  total,
  type LinhaAtividade,
  type LinhaTurma,
} from "./detalhes";

const turma = (o: Partial<LinhaTurma>): LinhaTurma => ({
  id: "t",
  professor_id: "p1",
  nome: "Turma",
  materia: "",
  idioma_ensinado: null,
  idioma_instrucao: null,
  nivel: null,
  criada_em: "2026-11-01T12:00:00Z",
  professor: { nome: "Ana" },
  turma_aluno: [{ count: 0 }],
  atividade_turma: [{ count: 0 }],
  ...o,
});

const atividade = (o: Partial<LinhaAtividade>): LinhaAtividade => ({
  id: "a",
  titulo: "Atividade",
  materia: "",
  idioma_ensinado: null,
  publicada: false,
  publica: false,
  prazo: null,
  criada_em: "2026-11-01T12:00:00Z",
  professor: { nome: "Ana" },
  exercicio: [{ count: 0 }],
  atividade_turma: [{ count: 0 }],
  ...o,
});

describe("detalhes do painel", () => {
  it("lê contagens e nomes embutidos", () => {
    expect(total([{ count: 4 }])).toBe(4);
    expect(total(null)).toBe(0);
    expect(nomeEmbutido([{ nome: "Bia" }])).toBe("Bia");
    expect(nomeEmbutido({ nome: "  " })).toBe("Sem nome");
    expect(nomeEmbutido(null)).toBe("Sem nome");
  });

  it("descreve matéria de turma e atividade", () => {
    const es = turma({ idioma_ensinado: "es", idioma_instrucao: "pt", nivel: "B1" });
    expect(descricaoTurma(es)).toBe("Espanhol explicado em português · B1");
    expect(assuntoDaTurma(es)).toBe("Espanhol");
    expect(assuntoDaTurma(turma({ materia: " Física " }))).toBe("Física");
    expect(descricaoTurma(turma({}))).toBe("Sem matéria");
    expect(materiaDaAtividade({ materia: "", idioma_ensinado: "en" })).toBe("Inglês");
    expect(materiaDaAtividade({ materia: "", idioma_ensinado: null })).toBe("");
  });

  it("agrupa assuntos sem diferenciar maiúsculas", () => {
    expect(maisComuns(["Matemática", "matemática", "Física", ""])).toEqual([
      { nome: "Matemática", total: 2 },
      { nome: "Física", total: 1 },
    ]);
  });

  it("resume turmas", () => {
    const r = resumoTurmas(
      [
        turma({ id: "1", turma_aluno: [{ count: 3 }], atividade_turma: [{ count: 2 }], criada_em: "2026-11-10T00:00:00Z" }),
        turma({ id: "2", professor_id: "p2", idioma_ensinado: "es", idioma_instrucao: "pt" }),
      ],
      "2026-11-05T00:00:00Z",
    );
    expect(r).toMatchObject({ total: 2, novas7: 1, semAlunos: 1, semAtividades: 1, mediaAlunos: 1.5, deIdioma: 1, professores: 2 });
  });

  it("resume atividades e entregas", () => {
    const entregas = contarPor(["b", "b", "c"]);
    expect(entregas.get("b")).toBe(2);
    const r = resumoAtividades(
      [
        atividade({ id: "a" }),
        atividade({ id: "b", publicada: true, publica: true, prazo: "2026-11-20" }),
        atividade({ id: "d", publicada: true }),
      ],
      entregas,
      "2026-10-01T00:00:00Z",
    );
    expect(r).toMatchObject({ total: 3, novas7: 3, rascunhos: 1, naBiblioteca: 1, comPrazo: 1, publicadasSemEntrega: 1 });
    expect(situacaoAtividade({ publicada: false, publica: true })).toBe("Rascunho");
    expect(situacaoAtividade({ publicada: true, publica: true })).toBe("Publicada e na biblioteca");
  });
});
