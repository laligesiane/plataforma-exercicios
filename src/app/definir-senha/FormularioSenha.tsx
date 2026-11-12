"use client";

import { useActionState } from "react";
import { CampoSenha } from "@/components/ui/CampoSenha";
import { Mensagem } from "@/components/ui/Mensagem";
import { botaoPrimario, rotulo } from "@/components/ui/estilos";
import { definirSenha } from "./actions";

export function FormularioSenha() {
  const [estado, acao, enviando] = useActionState(definirSenha, null);

  return (
    <form action={acao} className="space-y-4">
      <div>
        <label htmlFor="senha" className={rotulo}>
          Nova senha
        </label>
        <CampoSenha id="senha" name="senha" autoComplete="new-password" minLength={8} required />
      </div>
      <div>
        <label htmlFor="confirmacao" className={rotulo}>
          Repita a senha
        </label>
        <CampoSenha id="confirmacao" name="confirmacao" autoComplete="new-password" minLength={8} required />
      </div>
      <Mensagem estado={estado} />
      <button type="submit" disabled={enviando} className={`${botaoPrimario} w-full`}>
        {enviando ? "Salvando..." : "Salvar e entrar"}
      </button>
    </form>
  );
}
