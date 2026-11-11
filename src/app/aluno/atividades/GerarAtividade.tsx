"use client";

import { fmt } from "@/i18n/config";
import { useDicionario } from "@/i18n/cliente";
import Link from "next/link";
import { useActionState, useState } from "react";
import { Icone } from "@/components/jogos/Icones";
import { botaoPrimario, campo, rotulo } from "@/components/ui/estilos";
import { QUANTIDADES_SEM_IA, tiposSemIa, type TipoSemIa } from "@/lib/pratica/semIa";
import { criarAtividadeDosResumos } from "./actions";

type Opcao = { id: string; nome: string };

type Props = {
  resumos: (Opcao & { origem: string })[];
  materias: (Opcao & { resumos: number })[];
  cursos: Opcao[];
};

/** "Criar atividade": o aluno escolhe um resumo, uma matéria ou um curso, os tipos de pergunta e quantas. */
export function GerarAtividade({ resumos, materias, cursos }: Props) {
  const [estado, acao, criando] = useActionState(criarAtividadeDosResumos, null);
  const [tipos, setTipos] = useState<TipoSemIa[]>(["quiz", "verdadeiro-falso"]);
  const [quantidade, setQuantidade] = useState<number>(5);
  const [fonte, setFonte] = useState("");
  // Fechado por padrão: a página de Atividades mostra primeiro as atividades, não um formulário.
  const [aberto, setAberto] = useState(false);
  const d = useDicionario();
  const tx = d.gerarAtividade;
  const comResumo = materias.filter((m) => m.resumos > 0);

  return (
    <section aria-labelledby="titulo-gerar" className="mt-4 rounded-2xl border border-linha p-4 sm:p-5">
      <div className="flex items-center gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primaria-suave text-primaria">
          <Icone nome="brilho" className="size-6" />
        </span>
        <div className="min-w-0 grow">
          <h3 id="titulo-gerar" className="font-extrabold">
            {tx.titulo}
          </h3>
          <p className="text-sm text-tinta-suave">{tx.texto}</p>
        </div>
        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          aria-expanded={aberto}
          aria-controls="gerar-corpo"
          className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-bold ${aberto ? "bg-suave text-tinta-suave" : "bg-primaria text-white"}`}
        >
          {aberto ? tx.fechar : tx.abrir}
        </button>
      </div>

      {!aberto ? null : resumos.length === 0 ? (
        <p className="mt-4 text-sm text-tinta-suave">
          {tx.semResumos}{" "}
          <Link href="/aluno/cursos" className="font-bold text-primaria hover:underline">
            {tx.escreverPrimeiro}
          </Link>
        </p>
      ) : (
        <form id="gerar-corpo" action={acao} className="mt-5">
          <label htmlFor="fonte" className={rotulo}>
            {tx.deOnde}
          </label>
          <select id="fonte" name="fonte" required value={fonte} onChange={(e) => setFonte(e.target.value)} className={campo}>
            <option value="" disabled>
              {tx.escolha}
            </option>
            {cursos.length > 0 && (
              <optgroup label={tx.cursoInteiro}>
                {cursos.map((c) => (
                  <option key={c.id} value={`curso:${c.id}`}>
                    {c.nome}
                  </option>
                ))}
              </optgroup>
            )}
            {comResumo.length > 0 && (
              <optgroup label={tx.materiaInteira}>
                {comResumo.map((m) => (
                  <option key={m.id} value={`materia:${m.id}`}>
                    {m.nome} ({m.resumos === 1 ? d.aluno.resumos1 : fmt(d.aluno.resumosN, { n: m.resumos })})
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label={tx.umResumo}>
              {resumos.map((r) => (
                <option key={r.id} value={`resumo:${r.id}`}>
                  {r.origem ? `${r.nome} · ${r.origem}` : r.nome}
                </option>
              ))}
            </optgroup>
          </select>

          <fieldset className="mt-5">
            <legend className={rotulo}>{tx.tipos}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {(Object.entries(tiposSemIa) as [TipoSemIa, (typeof tiposSemIa)[TipoSemIa]][]).map(([tipo, info]) => {
                const marcado = tipos.includes(tipo);
                return (
                  <label
                    key={tipo}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primaria ${
                      marcado ? "border-primaria bg-primaria-suave" : "border-linha hover:border-tinta"
                    }`}
                  >
                    <input
                      type="checkbox"
                      name="tipo"
                      value={tipo}
                      checked={marcado}
                      onChange={() => setTipos((t) => (marcado ? t.filter((x) => x !== tipo) : [...t, tipo]))}
                      className="sr-only"
                    />
                    <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${marcado ? "bg-primaria text-white" : "bg-suave text-tinta-suave"}`}>
                      <Icone nome={tipo} className="size-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold">{info.nome}</span>
                      <span className="block text-xs text-tinta-suave">{info.descricao}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="mt-5">
            <legend className={rotulo}>{tx.quantas}</legend>
            <div className="flex gap-2">
              {QUANTIDADES_SEM_IA.map((q) => (
                <label
                  key={q}
                  className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-bold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primaria ${
                    quantidade === q ? "bg-tinta text-fundo" : "border border-linha text-tinta-suave hover:border-tinta"
                  }`}
                >
                  <input
                    type="radio"
                    name="quantidade"
                    value={q}
                    checked={quantidade === q}
                    onChange={() => setQuantidade(q)}
                    className="sr-only"
                  />
                  {q}
                </label>
              ))}
            </div>
          </fieldset>

          {estado?.erro && (
            <p role="alert" className="mt-4 rounded-xl bg-erro-fundo px-3.5 py-2.5 text-sm font-semibold text-erro">
              {estado.erro}
            </p>
          )}

          <button type="submit" disabled={criando || tipos.length === 0} className={`${botaoPrimario} mt-5`}>
            {criando ? tx.criando : tx.criar}
          </button>
        </form>
      )}
    </section>
  );
}
