"use client";

import { useEffect, useRef, useState } from "react";
import { useDicionario } from "@/i18n/cliente";
import { CODIGO_APP, extrairCodigo, type TamanhoCodigo } from "@/lib/auth/codigo";
import { botaoTexto, campo, rotulo } from "./estilos";

/**
 * Campo do código (e-mail: 6 a 10 números, conforme o Supabase; app autenticador: 6).
 * - autoComplete="one-time-code": o iPhone/iPad/Mac sugere o código que chegou no app Mail (iOS 17+) ou o do
 *   app Senhas; no Android, o teclado (Gboard, Samsung) sugere o código copiado da notificação.
 * - Aceita colar o código com espaço ou o texto do e-mail inteiro.
 * - Botão "Colar código" para quem copiou o código da notificação do Gmail.
 * - Envia sozinho quando o código chega inteiro de uma vez (sugestão do teclado ou colar) ou quando a pessoa
 *   digita até o tamanho máximo.
 */
export function CampoCodigo({
  rotuloTexto,
  enviando,
  tamanho = CODIGO_APP,
}: {
  rotuloTexto: string;
  enviando: boolean;
  tamanho?: TamanhoCodigo;
}) {
  const d = useDicionario();
  const [valor, setValor] = useState("");
  const [podeColar, setPodeColar] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const ultimoEnviado = useRef("");
  const chegouInteiro = useRef(false);

  useEffect(() => {
    setPodeColar(typeof navigator !== "undefined" && typeof navigator.clipboard?.readText === "function");
  }, []);

  useEffect(() => {
    const completo = valor.length === tamanho.max || (chegouInteiro.current && valor.length >= tamanho.min);
    if (!completo || enviando || ultimoEnviado.current === valor) return;
    ultimoEnviado.current = valor;
    ref.current?.form?.requestSubmit();
  }, [valor, enviando, tamanho]);

  function trocar(novo: string) {
    // Sugestão do teclado ou colar: o código chega todo de uma vez. Digitando, chega um número por vez.
    chegouInteiro.current = novo.length - valor.length > 1;
    setValor(novo);
  }

  async function colar() {
    try {
      const texto = await navigator.clipboard.readText();
      const codigo = extrairCodigo(texto, tamanho);
      if (codigo) trocar(codigo);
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
        pattern={`[0-9]{${tamanho.min},${tamanho.max}}`}
        maxLength={tamanho.max}
        required
        autoFocus
        placeholder={tamanho.min === tamanho.max ? "123456" : undefined}
        value={valor}
        onChange={(e) => trocar(extrairCodigo(e.target.value, tamanho))}
        onPaste={(e) => {
          const codigo = extrairCodigo(e.clipboardData.getData("text"), tamanho);
          if (!codigo) return;
          e.preventDefault();
          trocar(codigo);
        }}
        className={`${campo} text-center text-2xl font-bold tracking-[0.4em]`}
      />
    </div>
  );
}
