import { describe, expect, it } from "vitest";
import { ehMembroFundador, emLancamento } from "./lancamento";

describe("lançamento", () => {
  it("sem data de fim, o lançamento está valendo e toda conta é fundadora", () => {
    expect(emLancamento()).toBe(true);
    expect(ehMembroFundador("2026-11-11T10:00:00Z")).toBe(true);
  });

  it("sem data de cadastro não há selo", () => {
    expect(ehMembroFundador(null)).toBe(false);
    expect(ehMembroFundador(undefined)).toBe(false);
  });
});
