"use client";

import { useEffect } from "react";
import { botaoPrimario, botaoSecundario } from "@/components/ui/estilos";
import type { Dicionario } from "@/i18n/dicionarios/pt";

/** Barra que some no PDF. Abre a janela de impressão sozinha quando a página termina de carregar. */
export function BarraImpressao({ t }: { t: Dicionario["pdf"] }) {
  useEffect(() => {
    let cancelado = false;
    document.fonts.ready.then(() => {
      if (!cancelado) setTimeout(() => window.print(), 300);
    });
    return () => {
      cancelado = true;
    };
  }, []);

  return (
    <div className="sticky top-0 z-10 border-b border-linha bg-suave print:hidden">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <p className="text-sm text-tinta-suave">
          {t.instrucaoAntes} <strong className="text-tinta">{t.salvarComoPdf}</strong>
          {t.instrucaoDepois}
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={() => {
              // Aberta em outra aba: fecha. Se o navegador não deixar, volta.
              window.close();
              setTimeout(() => history.back(), 150);
            }} className={botaoSecundario}>
            {t.voltar}
          </button>
          <button type="button" onClick={() => window.print()} className={`${botaoPrimario} py-1.5 text-sm`}>
            {t.salvarComoPdf}
          </button>
        </div>
      </div>
    </div>
  );
}
