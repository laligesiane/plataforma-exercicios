import { describe, expect, it } from "vitest";
import { cadastrosPorDia, emailsDoPainel, podeVerPainel } from "./acesso";

describe("acesso ao painel", () => {
  it("sem a variável, ninguém entra", () => {
    expect(emailsDoPainel(undefined)).toEqual([]);
    expect(podeVerPainel("alguem@exemplo.com", [])).toBe(false);
  });

  it("aceita lista com espaços e maiúsculas", () => {
    const lista = emailsDoPainel(" Dona@Exemplo.com , outra@exemplo.com,");
    expect(lista).toEqual(["dona@exemplo.com", "outra@exemplo.com"]);
    expect(podeVerPainel("DONA@exemplo.com", lista)).toBe(true);
    expect(podeVerPainel("intruso@exemplo.com", lista)).toBe(false);
    expect(podeVerPainel(null, lista)).toBe(false);
  });
});

describe("cadastros por dia", () => {
  it("conta pelo dia de Brasília e preenche os dias vazios", () => {
    const agora = new Date("2026-11-11T15:00:00Z");
    const r = cadastrosPorDia(["2026-11-11T12:00:00Z", "2026-11-11T02:00:00Z", "2026-11-09T20:00:00Z"], 3, agora);
    // 02:00 UTC do dia 11 ainda é dia 10 em Brasília.
    expect(r).toEqual([
      { dia: "2026-11-09", total: 1 },
      { dia: "2026-11-10", total: 1 },
      { dia: "2026-11-11", total: 1 },
    ]);
  });
});
