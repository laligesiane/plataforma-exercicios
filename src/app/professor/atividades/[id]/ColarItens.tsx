"use client";

import { fmt } from "@/i18n/config";
import { useDicionario } from "@/i18n/cliente";
import { useState } from "react";
import { botaoSecundario, botaoTexto, campo } from "@/components/ui/estilos";
import { ajudaColar, itemEmBranco, itensColados } from "@/lib/atividades/colar";
import type { Exercicio } from "@/lib/atividades/modelo";
import { useExemplos } from "./exemplos";

/** Cria vários itens de uma vez a partir de linhas coladas. */
export function ColarItens({ exercicio, onChange }: { exercicio: Exercicio; onChange: (e: Exercicio) => void }) {
  const ajuda = ajudaColar[exercicio.tipo];
  const ex = useExemplos();
  const t = useDicionario().editorAtividade;
  const [aberto, setAberto] = useState(false);
  const [texto, setTexto] = useState("");
  const [aviso, setAviso] = useState("");
  if (!ajuda) return null;

  const colunas = exercicio.tipo === "classificar" ? exercicio.colunas : [];
  const previa = texto.trim() ? itensColados(exercicio.tipo, texto, colunas) : null;

  function adicionar() {
    if (!previa || previa.itens.length === 0) return;
    // Os itens em branco que o editor cria junto com o exercício saem, para os colados não ficarem depois deles.
    const mantidos = exercicio.itens.filter((item) => !itemEmBranco(item));
    const novo = { ...exercicio, itens: [...mantidos, ...previa.itens] } as Exercicio;
    if (novo.tipo === "classificar") {
      const usadas = new Set(novo.itens.map((item) => ("colunaId" in item ? item.colunaId : "")));
      const colunas = [...novo.colunas, ...previa.colunasNovas];
      novo.colunas = colunas.filter((c) => c.nome.trim() || usadas.has(c.id));
    }
    onChange(novo);
    const n = previa.itens.length;
    setAviso(n === 1 ? t.colarAdicionados1 : fmt(t.colarAdicionadosN, { n }));
    setTexto("");
    setAberto(false);
  }

  if (!aberto) {
    return (
      <span className="ml-4 inline-flex flex-wrap items-baseline gap-x-3">
        <button type="button" onClick={() => setAberto(true)} className={botaoTexto}>
          {t.colarVarios}
        </button>
        {aviso && (
          <span role="status" className="text-sm text-tinta-suave">
            {aviso}
          </span>
        )}
      </span>
    );
  }

  return (
    <div className="mt-4 rounded-xl bg-suave p-4">
      <p className="text-sm font-bold">{t.colarTitulo}</p>
      <p className="mt-1 text-sm text-tinta-suave">{t.colarAjuda[exercicio.tipo as keyof typeof t.colarAjuda] ?? ajuda.explicacao}</p>
      <textarea
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        rows={6}
        placeholder={ex.colar[exercicio.tipo] ?? ajuda.exemplo}
        aria-label={t.colarAria}
        className={`${campo} mt-3 font-mono text-sm`}
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" onClick={adicionar} disabled={!previa?.itens.length} className={botaoSecundario}>
          {previa?.itens.length ? (previa.itens.length === 1 ? t.adicionarN1 : fmt(t.adicionarN, { n: previa.itens.length })) : t.adicionar}
        </button>
        <button type="button" onClick={() => setAberto(false)} className={botaoTexto}>
          {t.cancelar}
        </button>
        {previa && previa.ignoradas > 0 && (
          <span className="text-sm text-aviso">
            {previa.ignoradas === 1 ? t.ignorada1 : fmt(t.ignoradasN, { n: previa.ignoradas })}
          </span>
        )}
      </div>
    </div>
  );
}
