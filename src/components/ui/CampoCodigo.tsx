"use client";

import { useEffect, useRef, useState } from "react";
import { useDicionario } from "@/i18n/cliente";
import { TAMANHO_CODIGO as TAMANHO, extrairCodigo } from "@/lib/auth/codigo";
import { botaoTexto, campo, rotulo } from "./estilos";

/**
 * Campo do código de 6 números (e-mail ou app autenticador).
 * - autoComplete="one-time-code": o iPhone/iPad/Mac sugere o código que chegou no app Mail (iOS 17+) ou o do
 *   app Senhas; no Android, o teclado (Gboard, Samsung) sugere o código copiado da notificação.
 * - Aceita colar o código com espaço ou o texto do e-mail inteiro.
 * - Botão "Colar código" para quem copiou o código da notificação do Gmail.
 * - Com os 6 números no campo, já envia sozinho.
 */
export function CampoCodigo({ rotuloTexto, enviando }: { rotuloTexto: string; enviando: boolean }) {
  const d = useDicionario();
  const [valor, setValor] = useState("");
  const [podeColar, setPodeColar] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const ultimoEnviado = useRef("");

  useEffect(() => {
    setPodeColar(typeof navigator !== "undefined" && typeof navigator.clipboard?.readText === "function");
  }, []);

  useEffect(() => {
    if (valor.length !== TAMANHO || enviando || ultimoEnviado.current === valor) return;
    ultimoEnviado.current = valor;
    ref.current?.form?.requestSubmit();
  }, [valor, enviando]);

  async function colar() {
    try {
      const texto = await navigator.clipboard.readText();
      const codigo = extrairCodigo(texto);
      if (codigo) setValor(codigo);
    } catch {
      // Sem permissão para ler a área de transferência: a pessoa ainda pode segurar o dedo no campo e colar.
    }
    ref.current?.focus();
  }

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor="codigo" className={rotulo}>
          {rotuloTexto}
        </label>
        {podeColar && (
          <button type="button" onClick={colar} className={`${botaoTexto} inline-flex items-center gap-1.5`}>
            <svg
              viewBox="0 0 24 24"
              className="size-4"
              aria-hidden
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="8" y="2" width="8" height="4" rx="1" />
              <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
            </svg>
            {d.entrar.colarCodigo}
          </button>
        )}
      </div>
      <input
        ref={ref}
        id="codigo"
        name="codigo"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        autoCorrect="off"
        spellCheck={false}
        pattern="[0-9]{6}"
        maxLength={TAMANHO}
        required
        autoFocus
        placeholder="123456"
        value={valor}
        onChange={(e) => setValor(extrairCodigo(e.target.value))}
        onPaste={(e) => {
          const codigo = extrairCodigo(e.clipboardData.getData("text"));
          if (!codigo) return;
          e.preventDefault();
          setValor(codigo);
        }}
        className={`${campo} text-center text-2xl font-bold tracking-[0.4em]`}
      />
    </div>
  );
}
