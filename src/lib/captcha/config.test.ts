import { describe, expect, it } from "vitest";
import { erroDeCaptcha, opcaoCaptcha } from "./config";

describe("captcha", () => {
  it("manda o token quando o formulário tem", () => {
    const f = new FormData();
    f.set("cf-turnstile-response", "abc");
    expect(opcaoCaptcha(f)).toEqual({ captchaToken: "abc" });
  });

  it("não manda nada quando o captcha está desligado", () => {
    expect(opcaoCaptcha(new FormData())).toEqual({});
  });

  it("reconhece o erro de captcha do Supabase", () => {
    expect(erroDeCaptcha({ code: "captcha_failed" })).toBe(true);
    expect(erroDeCaptcha({ message: "captcha protection: request disallowed (timeout-or-duplicate)" })).toBe(true);
    expect(erroDeCaptcha({ message: "Invalid login credentials" })).toBe(false);
    expect(erroDeCaptcha(null)).toBe(false);
  });
});
