"use client";

import { useActionState, useState } from "react";
import { fmt } from "@/i18n/config";
import { useDicionario } from "@/i18n/cliente";
import { Mensagem } from "@/components/ui/Mensagem";
import { botaoSecundario, campo, rotulo } from "@/components/ui/estilos";
import { excluirConta } from "./actions-excluir";

export function ExcluirConta({ professor }: { professor: boolean }) {
  const [aberto, setAberto] = useState(false);
  const [estado, acao, enviando] = useActionState(excluirConta, null);
  const t = useDicionario().perfilPagina;

  if (!aberto) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-tinta-suave">{t.excluirTexto}</p>
        <button type="button" onClick={() => setAberto(true)} className={`${botaoSecundario} text-erro hover:border-erro`}>
          {t.excluirMinha}
        </button>
      </div>
    );
  }

  return (
    <form action={acao} className="space-y-4 rounded-2xl bg-erro-fundo p-4">
      <p className="text-sm text-tinta">
        <strong>{t.apagaSempre}</strong>
        {t.seuPerfil}
        {professor ? t.apagaProfessor : t.apagaAluno}
        {t.exporteAntes}
      </p>
      <div>
        <label htmlFor="confirmacao" className={rotulo}>
          {fmt(t.digiteConfirmar, { palavra: "EXCLUIR" })}
        </label>
        <input id="confirmacao" name="confirmacao" autoComplete="off" required className={campo} />
      </div>
      <Mensagem estado={estado} />
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={enviando} className="rounded-full bg-erro px-5 py-2 text-sm font-bold text-white disabled:opacity-60">
          {enviando ? t.excluindo : t.excluirSempre}
        </button>
        <button type="button" onClick={() => setAberto(false)} className={botaoSecundario}>
          {t.cancelar}
        </button>
      </div>
    </form>
  );
}
