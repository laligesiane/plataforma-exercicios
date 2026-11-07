"use client";

import { fmt } from "@/i18n/config";
import { useDicionario, useIdioma } from "@/i18n/cliente";
import { botaoTexto } from "@/components/ui/estilos";
import { idiomaNaFrase, type Idioma } from "@/lib/idiomas";

/** Avisa quem escolheu "Uma matéria" mas escreveu o nome de um idioma, e oferece trocar para "Um idioma". */
export function AvisoMateriaIdioma({ idioma, onUsarIdioma }: { idioma: Idioma | null; onUsarIdioma: (codigo: Idioma) => void }) {
  const d = useDicionario();
  const site = useIdioma();
  if (!idioma) return null;
  const nome = d.linguas.nomes[idioma];
  return (
    <div role="status" className="mt-2 rounded-xl bg-primaria-suave px-3.5 py-3 text-sm">
      <p>
        <strong className="font-bold">{fmt(d.professor.ehIdioma, { idioma: nome })}</strong>{" "}
        <span className="text-tinta-suave">{fmt(d.professor.ehIdiomaTexto, { idioma: idiomaNaFrase(nome, site) })}</span>
      </p>
      <button type="button" onClick={() => onUsarIdioma(idioma)} className={`${botaoTexto} mt-1`}>
        {d.professor.usarIdioma}
      </button>
    </div>
  );
}
