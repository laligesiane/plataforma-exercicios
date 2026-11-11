"use client";

import { useActionState } from "react";
import { Mensagem } from "@/components/ui/Mensagem";
import { CampoCodigo } from "@/components/ui/CampoCodigo";
import { botaoPrimario } from "@/components/ui/estilos";
import { verificarSegundaEtapa } from "./actions";

export function FormularioVerificar({ proximo }: { proximo?: string }) {
  const [estado, acao, enviando] = useActionState(verificarSegundaEtapa, null);

  return (
    <form action={acao} className="space-y-4">
      {proximo && <input type="hidden" name="proximo" value={proximo} />}
      <CampoCodigo rotuloTexto="Código do app" enviando={enviando} />
      <Mensagem estado={estado} />
      <button type="submit" disabled={enviando} className={`${botaoPrimario} w-full`}>
        {enviando ? "Conferindo..." : "Confirmar"}
      </button>
    </form>
  );
}
