"use client";

import { createContext, useContext } from "react";
import { useDicionario } from "@/i18n/cliente";
import type { TipoExercicio } from "@/lib/atividades/modelo";

/**
 * Textos de exemplo (placeholders) do editor de atividade (d.exemplosEditor). A atividade de idioma mostra exemplos em espanhol;
 * a de qualquer outra matéria, exemplos neutros, para o professor de Ciências não ver "iba" e "perro".
 */
export type Exemplos = {
  frase: string;
  resposta: string;
  erro: string;
  explicacaoErros: string;
  dica: string;
  pergunta: string;
  palavraExtra: string;
  colunas: [string, string];
  cartao: string;
  esquerda: string;
  direita: string;
  explicacaoPar: string;
  propostaEscrita: string;
  propostaOral: string;
  orientacao: string;
  legendaImagem: string;
  legenda: string;
  colar: Partial<Record<TipoExercicio, string>>;
};

const Contexto = createContext<Exemplos | null>(null);

/** Os exemplos vêm do dicionário, no idioma do site. */
export function ExemplosDoEditor({ tipo, children }: { tipo: "idioma" | "materia"; children: React.ReactNode }) {
  const ex = useDicionario().exemplosEditor;
  return <Contexto.Provider value={(tipo === "idioma" ? ex.idioma : ex.materia) as Exemplos}>{children}</Contexto.Provider>;
}

export function useExemplos(): Exemplos {
  const ex = useDicionario().exemplosEditor;
  return useContext(Contexto) ?? (ex.materia as Exemplos);
}
