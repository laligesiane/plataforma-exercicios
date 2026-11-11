import { describe, expect, it } from "vitest";
import { extrairCodigo } from "./codigo";

describe("extrairCodigo", () => {
  it("aceita o código puro ou com espaço/traço", () => {
    expect(extrairCodigo("123456")).toBe("123456");
    expect(extrairCodigo("123 456")).toBe("123456");
    expect(extrairCodigo("123-456")).toBe("123456");
  });
  it("acha o código no texto do e-mail colado", () => {
    expect(extrairCodigo("123456 é o seu código da Repasa")).toBe("123456");
    expect(extrairCodigo("Your Repasa code: 654321. It expires in 1 hour.")).toBe("654321");
  });
  it("ao digitar, fica só com os números (até 6)", () => {
    expect(extrairCodigo("12a")).toBe("12");
    expect(extrairCodigo("1234567")).toBe("123456");
  });
});
