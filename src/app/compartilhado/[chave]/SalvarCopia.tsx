"use client";

import { useState, useTransition } from "react";
import { salvarCopiaCompartilhada } from "../actions";
import { useDicionario } from "@/i18n/cliente";

/** "Salvar uma cópia nos meus resumos": a cópia vai para "Meus resumos" de quem recebeu o link. */
export function SalvarCopia({ chave }: { chave: string }) {
  const tx = useDicionario().compartilhar;
  const [erro, setErro] = useState("");
  const [salvando, iniciar] = useTransition();
  return (
    <div>
      <button
        type="button"
        disabled={salvando}
        onClick={() =>
          iniciar(async () => {
            setErro("");
            const r = await salvarCopiaCompartilhada(chave);
            if (r?.erro) setErro(r.erro);
          })
        }
        className="inline-flex h-11 items-center rounded-full border-2 border-primaria px-5 text-sm font-bold text-primaria transition-colors hover:bg-primaria-suave disabled:opacity-60"
      >
        {salvando ? tx.salvando : tx.salvarCopia}
      </button>
      <p className="mt-1.5 text-sm text-tinta-suave">{tx.salvarCopiaTexto}</p>
      {erro && (
        <p role="alert" className="mt-2 text-sm text-erro">
          {erro}
        </p>
      )}
    </div>
  );
}
