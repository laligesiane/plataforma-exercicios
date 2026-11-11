"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useIdioma } from "@/i18n/cliente";
import { CHAVE_SITE_TURNSTILE } from "@/lib/captcha/config";

type Turnstile = {
  render: (el: HTMLElement, opcoes: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const URL_SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let carregando: Promise<void> | null = null;

function carregarScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  carregando ??= new Promise((ok, falha) => {
    const s = document.createElement("script");
    s.src = URL_SCRIPT;
    s.async = true;
    s.onload = () => ok();
    s.onerror = () => {
      carregando = null;
      falha(new Error("turnstile"));
    };
    document.head.appendChild(s);
  });
  return carregando;
}

/**
 * Diz se o formulário já pode ser enviado: sem captcha, sempre; com captcha, só depois do token chegar.
 * Use `pronto` no disabled do botão e passe `aoMudar` para o <Captcha>.
 */
export function useCaptcha() {
  const [pronto, setPronto] = useState(!CHAVE_SITE_TURNSTILE);
  const aoMudar = useCallback((ok: boolean) => setPronto(ok), []);
  return { pronto, aoMudar };
}

/**
 * Verificação contra robôs dentro de um formulário. Na maioria das vezes não aparece nada
 * (só pede um clique quando desconfia). Coloca o token no campo cf-turnstile-response do formulário.
 * `reiniciar` muda a cada resposta do servidor: o token só vale uma vez, então pega um novo.
 * Sem a chave na Vercel, não mostra nada.
 */
export function Captcha({ reiniciar, aoMudar }: { reiniciar?: unknown; aoMudar?: (pronto: boolean) => void }) {
  const caixa = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const idioma = useIdioma();
  const avisar = useRef(aoMudar);
  avisar.current = aoMudar;

  useEffect(() => {
    if (!CHAVE_SITE_TURNSTILE) return;
    let cancelado = false;
    carregarScript()
      .then(() => {
        if (cancelado || !caixa.current || !window.turnstile) return;
        widget.current = window.turnstile.render(caixa.current, {
          sitekey: CHAVE_SITE_TURNSTILE,
          appearance: "interaction-only",
          language: idioma === "pt" ? "pt-br" : idioma,
          callback: () => avisar.current?.(true),
          "expired-callback": () => avisar.current?.(false),
          "timeout-callback": () => avisar.current?.(false),
          // Se o Turnstile falhar, libera o botão: o servidor responde com a mensagem de captcha.
          "error-callback": () => avisar.current?.(true),
        });
      })
      .catch(() => avisar.current?.(true));
    return () => {
      cancelado = true;
      if (widget.current && window.turnstile) {
        window.turnstile.remove(widget.current);
        avisar.current?.(false);
      }
      widget.current = null;
    };
  }, [idioma]);

  useEffect(() => {
    if (reiniciar && widget.current && window.turnstile) {
      avisar.current?.(false);
      window.turnstile.reset(widget.current);
    }
  }, [reiniciar]);

  if (!CHAVE_SITE_TURNSTILE) return null;
  return <div ref={caixa} className="flex justify-center empty:hidden" />;
}
