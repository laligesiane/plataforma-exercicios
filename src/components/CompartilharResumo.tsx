"use client";

import { useEffect, useState, useTransition } from "react";
import { compartilharResumo, pararDeCompartilhar } from "@/app/compartilhado/actions";
import { fmt } from "@/i18n/config";
import { useDicionario } from "@/i18n/cliente";
import { botaoPrimario, campo } from "@/components/ui/estilos";

const traco = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Ícone de compartilhar (três pontinhos ligados), no traço dos outros ícones. */
export const iconeCompartilhar = (
  <svg viewBox="0 0 24 24" className="size-4.5 shrink-0" aria-hidden {...traco}>
    <circle cx="18" cy="5" r="2.5" />
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="19" r="2.5" />
    <path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4" />
  </svg>
);

const iconeCopiar = (
  <svg viewBox="0 0 24 24" className="size-4.5 shrink-0" aria-hidden {...traco}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15V6a2 2 0 0 1 2-2h9" />
  </svg>
);

const iconeWhatsapp = (
  <svg viewBox="0 0 24 24" className="size-4.5 shrink-0" aria-hidden {...traco}>
    <path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8z" />
    <path d="M9.5 9.5c.3 1.8 2.2 3.8 4 4.2l1-1 1.6.7-.4 1.5c-3 .3-6.5-3-6.7-6l1.4-.5.8 1.5z" />
  </svg>
);

const pilula =
  "inline-flex h-11 items-center gap-2 rounded-full border-2 border-linha px-4 text-sm font-bold transition-colors hover:border-primaria hover:text-primaria disabled:opacity-60";

/**
 * Compartilhar o resumo por link: cria o link, copia, manda pelo WhatsApp (ou pelo menu do celular)
 * e para de compartilhar quando quiser. Quem abre precisa entrar na Repasa.
 */
export function CompartilharResumo({ id, titulo, chaveInicial }: { id: string; titulo: string; chaveInicial: string | null }) {
  const tx = useDicionario().compartilhar;
  const [chave, setChave] = useState(chaveInicial);
  const [aviso, setAviso] = useState("");
  const [copiado, setCopiado] = useState(false);
  const [origem, setOrigem] = useState("");
  const [podeEnviar, setPodeEnviar] = useState(false);
  const [ocupado, iniciar] = useTransition();

  useEffect(() => {
    setOrigem(window.location.origin);
    setPodeEnviar(typeof navigator.share === "function");
  }, []);

  const link = chave ? `${origem}/compartilhado/${chave}` : "";
  const mensagem = fmt(tx.mensagem, { titulo });

  function criar() {
    setAviso("");
    iniciar(async () => {
      const r = await compartilharResumo(id);
      if (r.erro) setAviso(r.erro);
      else setChave(r.chave ?? null);
    });
  }

  function parar() {
    if (!window.confirm(tx.pararPergunta)) return;
    setAviso("");
    iniciar(async () => {
      const r = await pararDeCompartilhar(id);
      if (r.erro) setAviso(r.erro);
      else {
        setChave(null);
        setAviso(tx.parado);
      }
    });
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(link);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      // Sem permissão para a área de transferência: seleciona o link para copiar à mão.
      (document.getElementById("link-compartilhado") as HTMLInputElement | null)?.select();
    }
  }

  async function enviar() {
    try {
      await navigator.share({ title: titulo, text: mensagem, url: link });
    } catch {
      // A pessoa fechou o menu de compartilhar: não precisa avisar nada.
    }
  }

  return (
    <section id="compartilhar" className="esconder-no-foco mt-10 scroll-mt-24 rounded-2xl border border-linha p-5 sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <span className="text-primaria">{iconeCompartilhar}</span>
        {tx.titulo}
      </h2>
      <p className="mt-1 text-sm text-tinta-suave">{tx.texto}</p>

      {chave ? (
        <div className="mt-4 space-y-3">
          <label htmlFor="link-compartilhado" className="sr-only">
            {tx.link}
          </label>
          <input id="link-compartilhado" readOnly value={link} onFocus={(e) => e.currentTarget.select()} className={`${campo} font-mono text-sm`} />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={copiar} className={`${botaoPrimario} inline-flex items-center gap-2`}>
              {iconeCopiar}
              {copiado ? tx.copiado : tx.copiar}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${mensagem} ${link}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className={pilula}
            >
              {iconeWhatsapp}
              {tx.whatsapp}
            </a>
            {podeEnviar && (
              <button type="button" onClick={enviar} className={pilula}>
                {iconeCompartilhar}
                {tx.enviar}
              </button>
            )}
          </div>
          <button type="button" onClick={parar} disabled={ocupado} className="text-sm font-bold text-tinta-suave hover:text-erro">
            {tx.parar}
          </button>
        </div>
      ) : (
        <button type="button" onClick={criar} disabled={ocupado} className={`${botaoPrimario} mt-4 inline-flex items-center gap-2`}>
          {iconeCompartilhar}
          {ocupado ? tx.criando : tx.criarLink}
        </button>
      )}
      {aviso && (
        <p role="status" className="mt-3 text-sm text-tinta-suave">
          {aviso}
        </p>
      )}
    </section>
  );
}
