"use client";

import { fmt } from "@/i18n/config";
import { useDicionario } from "@/i18n/cliente";
import { useMemo, useState } from "react";
import { BotaoSom } from "@/components/exercicios/BotaoSom";
import { registrarEvento } from "@/lib/analytics/cliente";
import { rodadaDeCartoes, totalDeRodadas, type Cartao } from "@/lib/documento/cartoes";
import { embaralhar } from "@/lib/embaralhar";
import { cartoesDoJogo, montarComplete, montarLigar, montarQuiz, montarVerdadeiroFalso, type ModoJogo } from "@/lib/documento/jogos";
import { EstudarCartoes } from "./EstudarCartoes";
import { JogoLigar } from "./JogoLigar";
import { JogoMemoria } from "./JogoMemoria";
import { JogoPerguntas } from "./JogoPerguntas";
import { JogoVerdadeiroFalso } from "./JogoVerdadeiroFalso";
import type { AcoesFim } from "./comum";

/**
 * Escolhe os 10 cartões da rodada e monta o jogo pedido.
 * Cada vez que o jogo abre, a ordem e os cartões mudam (a semente vem nova do servidor a cada visita).
 * "Jogar de novo" embaralha tudo outra vez (outros cartões, se o resumo tiver mais de 10);
 * "Outros 10 cartões" passa para os próximos da mesma ordem, sem repetir os que acabou de ver.
 */
export function Jogo({
  modo,
  cartoes,
  resumoId,
  semente: sementeDaVisita = resumoId,
  hrefJogos = `/aluno/resumos/${resumoId}/jogar`,
}: {
  modo: ModoJogo;
  cartoes: Cartao[];
  resumoId: string;
  /** Aleatória a cada visita. Vem do servidor para a página e o navegador montarem o mesmo jogo. */
  semente?: string;
  /** Para onde "Outros jogos" leva no fim (o resumo compartilhado tem a lista em outro endereço). */
  hrefJogos?: string;
}) {
  const [rodada, setRodada] = useState(0);
  const [vez, setVez] = useState(0);
  // Cada jogo usa só os cartões que fazem sentido para ele (ex.: lacunas só no "Complete a frase").
  const usaveis = useMemo(() => cartoesDoJogo(modo, cartoes), [modo, cartoes]);
  const baralho = useMemo(() => embaralhar(usaveis, `${sementeDaVisita}:${modo}:${vez}`), [usaveis, sementeDaVisita, modo, vez]);
  const daRodada = useMemo(() => rodadaDeCartoes(baralho, rodada), [baralho, rodada]);
  const semente = `${sementeDaVisita}:${modo}:${vez}:${rodada}`;
  const rodadas = totalDeRodadas(usaveis);
  const t = useDicionario().jogos;

  const acoes: AcoesFim = {
    deNovo: () => {
      setVez((v) => v + 1);
      setRodada(0);
    },
    outrosCartoes: rodadas > 1 ? () => setRodada((r) => r + 1) : undefined,
    hrefJogos,
    aoTerminar: () => registrarEvento("jogo_concluido", { modo, cartoes: daRodada.length }),
  };

  const jogo = (() => {
    switch (modo) {
      case "cartoes":
        return <EstudarCartoes cartoes={daRodada} acoes={acoes} />;
      case "memoria":
        return <JogoMemoria cartoes={daRodada} semente={semente} acoes={acoes} />;
      case "quiz":
        return <JogoPerguntas perguntas={montarQuiz(daRodada, semente)} instrucao={t.instrucaoQuiz} acoes={acoes} />;
      case "complete":
        return <JogoPerguntas perguntas={montarComplete(daRodada, semente)} instrucao={t.instrucaoComplete} acoes={acoes} />;
      case "verdadeiro-falso":
        return <JogoVerdadeiroFalso afirmacoes={montarVerdadeiroFalso(daRodada, semente)} acoes={acoes} />;
      case "ligar":
        return <JogoLigar telas={montarLigar(daRodada, semente)} acoes={acoes} />;
    }
  })();

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3 text-xs text-tinta-suave">
        <span>
          {rodadas > 1 ? fmt(t.rodada, { n: (rodada % rodadas) + 1, total: rodadas }) : ""}
          {daRodada.length === 1 ? t.cartao1 : fmt(t.cartoesN, { n: daRodada.length })}
        </span>
        <BotaoSom />
      </div>
      {/* A chave recomeça o jogo do zero a cada rodada nova ou "jogar de novo". */}
      <div key={semente}>{jogo}</div>
    </div>
  );
}
