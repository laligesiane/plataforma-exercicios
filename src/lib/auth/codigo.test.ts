import { describe, expect, it } from "vitest";
import { CODIGO_EMAIL, extrairCodigo } from "./codigo";

describe("extrairCodigo (app, 6 números)", () => {
  it("aceita o código puro ou com espaço/traço", () => {
    expect(extrairCodigo("123456")).toBe("123456");
    expect(extrairCodigo("123 456")).toBe("123456");
    expect(extrairCodigo("123-456")).toBe("123456");
  });
  it("ao digitar, fica só com os números (até 6)", () => {
    expect(extrairCodigo("12a")).toBe("12");
    expect(extrairCodigo("1234567")).toBe("123456");
  });
});

describe("extrairCodigo (e-mail, 6 a 10 números)", () => {
  it("aceita código de 6 e de 8 números", () => {
    expect(extrairCodigo("123456", CODIGO_EMAIL)).toBe("123456");
    expect(extrairCodigo("98217416", CODIGO_EMAIL)).toBe("98217416");
    expect(extrairCodigo("9821 7416", CODIGO_EMAIL)).toBe("98217416");
  });
  it("acha o código no texto do e-mail colado", () => {
    expect(extrairCodigo("98217416 é o seu código da Repasa", CODIGO_EMAIL)).toBe("98217416");
    expect(extrairCodigo("Your Repasa code: 654321. It expires in 1 hour.", CODIGO_EMAIL)).toBe("654321");
  });
  it("ao digitar, fica só com os números (até 10)", () => {
    expect(extrairCodigo("1234", CODIGO_EMAIL)).toBe("1234");
    expect(extrairCodigo("123456789012", CODIGO_EMAIL)).toBe("1234567890");
  });
});
