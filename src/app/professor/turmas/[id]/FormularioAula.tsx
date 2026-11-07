"use client";

import { useDicionario } from "@/i18n/cliente";
import { CampoData } from "@/components/ui/CampoData";
import { useActionState, useEffect, useRef } from "react";
import { Mensagem } from "@/components/ui/Mensagem";
import { botaoPrimario, campo, rotulo } from "@/components/ui/estilos";
import type { Aula } from "@/lib/aulas";
import { salvarAula } from "./actions-aulas";

/** Sem `aula`: registra uma nova. Com `aula`: edita aquela. */
export function FormularioAula({ turmaId, hoje, aula }: { turmaId: string; hoje: string; aula?: Aula }) {
  const [estado, acao, enviando] = useActionState(salvarAula, null);
  const formulario = useRef<HTMLFormElement>(null);
  const s = aula?.id ?? "nova";
  const d = useDicionario();
  const t = d.professor;

  useEffect(() => {
    if (estado?.sucesso && !aula) formulario.current?.reset();
  }, [estado, aula]);

  return (
    <form ref={formulario} action={acao} className="space-y-4">
      <input type="hidden" name="turma_id" value={turmaId} />
      {aula && <input type="hidden" name="id" value={aula.id} />}
      <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
        <div>
          <label htmlFor={`data-${s}`} className={rotulo}>
            {t.data}
          </label>
          <CampoData id={`data-${s}`} name="data" required defaultValue={aula?.data ?? hoje} />
        </div>
        <div>
          <label htmlFor={`titulo-${s}`} className={rotulo}>
            {t.temaAula} <span className="font-normal text-tinta-suave">{d.comum.opcional}</span>
          </label>
          <input
            id={`titulo-${s}`}
            name="titulo"
            maxLength={200}
            defaultValue={aula?.titulo}
            placeholder={t.temaExemplo}
            className={campo}
          />
        </div>
      </div>
      <div>
        <label htmlFor={`resumo-${s}`} className={rotulo}>
          {t.visto}
        </label>
        <textarea
          id={`resumo-${s}`}
          name="resumo"
          rows={4}
          maxLength={5000}
          defaultValue={aula?.resumo}
          placeholder={t.vistoExemplo}
          className={campo}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`passos-${s}`} className={rotulo}>
            {t.proxima}
          </label>
          <textarea
            id={`passos-${s}`}
            name="proximos_passos"
            rows={3}
            maxLength={3000}
            defaultValue={aula?.proximos_passos}
            placeholder={t.proximaExemplo}
            className={campo}
          />
        </div>
        <div>
          <label htmlFor={`tarefa-${s}`} className={rotulo}>
            {t.casa}
          </label>
          <textarea
            id={`tarefa-${s}`}
            name="tarefa"
            rows={3}
            maxLength={3000}
            defaultValue={aula?.tarefa}
            placeholder={t.casaExemplo}
            className={campo}
          />
        </div>
      </div>
      <Mensagem estado={estado} />
      <button type="submit" disabled={enviando} className={botaoPrimario}>
        {enviando ? d.comum.salvando : aula ? t.salvarAlteracoes : t.registrarAula}
      </button>
    </form>
  );
}
