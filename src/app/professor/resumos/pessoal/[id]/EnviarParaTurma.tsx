"use client";

import { useActionState } from "react";
import { Mensagem } from "@/components/ui/Mensagem";
import { botaoPrimario, campo } from "@/components/ui/estilos";
import { useDicionario } from "@/i18n/cliente";
import { enviarResumoParaTurma } from "../../actions";

/** Escolher a turma e levar o resumo sem turma para lá (como rascunho). */
export function EnviarParaTurma({ id, turmas }: { id: string; turmas: { id: string; nome: string }[] }) {
  const [estado, acao, enviando] = useActionState(enviarResumoParaTurma, null);
  const t = useDicionario().professor;
  return (
    <form action={acao} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1">
          <label htmlFor="turma_destino" className="mb-1.5 block text-sm font-bold">
            {t.enviarParaTurma}
          </label>
          <select id="turma_destino" name="turma_id" required defaultValue={turmas.length === 1 ? turmas[0].id : ""} className={campo}>
            <option value="" disabled>
              {t.escolha}
            </option>
            {turmas.map((x) => (
              <option key={x.id} value={x.id}>
                {x.nome}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" disabled={enviando} className={botaoPrimario}>
          {t.enviar}
        </button>
      </div>
      <p className="text-sm text-tinta-suave">{t.enviarParaTurmaTexto}</p>
      <Mensagem estado={estado} />
    </form>
  );
}
