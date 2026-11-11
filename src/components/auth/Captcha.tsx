"use client";

import { useEffect, useRef } from "react";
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
 * Verificação contra robôs dentro de um formulário. Na maioria das vezes não aparece nada
 * (só pede um clique quando desconfia). Coloca o token no campo cf-turnstile-response do formulário.
 * `reiniciar` muda a cada resposta do servidor: o token só vale uma vez, então pega um novo.
 * Sem a chave na Vercel, não mostra nada.
 */
export function Captcha({ reiniciar }: { reiniciar?: unknown }) {
  const caixa = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const idioma = useIdioma();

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
        });
      })
      .catch(() => {});
    return () => {
      cancelado = true;
      if (widget.current && window.turnstile) window.turnstile.remove(widget.current);
      widget.current = null;
    };
  }, [idioma]);

  useEffect(() => {
    if (reiniciar && widget.current && window.turnstile) window.turnstile.reset(widget.current);
  }, [reiniciar]);

  if (!CHAVE_SITE_TURNSTILE) return null;
  return <div ref={caixa} className="flex justify-center empty:hidden" />;
}
