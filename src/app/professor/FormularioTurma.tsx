"use client";

import { useDicionario } from "@/i18n/cliente";
import { useActionState, useState } from "react";
import { Mensagem } from "@/components/ui/Mensagem";
import { botaoPrimario, campo, rotulo } from "@/components/ui/estilos";
import { idiomaNaMateria, idiomas, type Idioma } from "@/lib/idiomas";
import { niveis } from "@/lib/atividades/modelo";
import { AvisoMateriaIdioma } from "./AvisoMateriaIdioma";
import { sugestoesMateria } from "@/lib/turmas";
import { criarTurma } from "./actions";

export function FormularioTurma() {
  const [estado, acao, enviando] = useActionState(criarTurma, null);
  const [tipo, setTipo] = useState<"idioma" | "materia">("materia");
  const [materia, setMateria] = useState("");
  const [ensinado, setEnsinado] = useState("");
  const d = useDicionario();
  const t = d.professor;
  const opcoes = Object.keys(idiomas).map((c) => [c, d.linguas.nomes[c as Idioma]] as const);

  return (
    <form action={acao} className="space-y-4">
      <div>
        <label htmlFor="nome" className={rotulo}>
          {t.nomeTurma}
        </label>
        <input
          id="nome"
          name="nome"
          placeholder={tipo === "idioma" ? t.exemploIdioma : t.exemploMateria}
          required
          className={campo}
        />
      </div>

      <fieldset>
        <legend className={rotulo}>{t.oQueEnsina}</legend>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["materia", t.umaMateria],
              ["idioma", t.umIdioma],
            ] as const
          ).map(([valor, texto]) => (
            <label
              key={valor}
              className={`cursor-pointer rounded-full border-2 px-4 py-1.5 text-sm font-bold transition-colors ${tipo === valor ? "border-primaria bg-primaria-suave text-primaria" : "border-linha text-tinta-suave hover:border-tinta"}`}
            >
              <input
                type="radio"
                name="tipo"
                value={valor}
                checked={tipo === valor}
                onChange={() => setTipo(valor)}
                className="sr-only"
              />
              {texto}
            </label>
          ))}
        </div>
      </fieldset>

      {tipo === "idioma" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="idioma_ensinado" className={rotulo}>
              {t.idiomaEnsina}
            </label>
            <select id="idioma_ensinado" name="idioma_ensinado" required value={ensinado} onChange={(e) => setEnsinado(e.target.value)} className={campo}>
              <option value="" disabled>
                {t.escolha}
              </option>
              {opcoes.map(([codigo, nome]) => (
                <option key={codigo} value={codigo}>
                  {nome}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="idioma_instrucao" className={rotulo}>
              {t.idiomaExplicacoes}
            </label>
            <select id="idioma_instrucao" name="idioma_instrucao" required defaultValue="" className={campo}>
              <option value="" disabled>
                {t.escolha}
              </option>
              {opcoes.map(([codigo, nome]) => (
                <option key={codigo} value={codigo}>
                  {nome}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="nivel" className={rotulo}>
              {t.nivel}
            </label>
            <select id="nivel" name="nivel" defaultValue="" className={campo}>
              <option value="">{t.nivelNaoInformar}</option>
              {niveis.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : (
        <div>
          <label htmlFor="materia" className={rotulo}>
            {t.materia}
          </label>
          <input
            id="materia"
            name="materia"
            required
            maxLength={80}
            list="sugestoes-materia"
            placeholder={t.materiaExemplo}
            value={materia}
            onChange={(e) => setMateria(e.target.value)}
            className={campo}
          />
          <AvisoMateriaIdioma
            idioma={idiomaNaMateria(materia)}
            onUsarIdioma={(codigo) => {
              setEnsinado(codigo);
              setTipo("idioma");
            }}
          />
          <datalist id="sugestoes-materia">
            {sugestoesMateria.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </div>
      )}

      <Mensagem estado={estado} />
      <button type="submit" disabled={enviando} className={botaoPrimario}>
        {enviando ? d.comum.criando : t.criarTurma}
      </button>
    </form>
  );
}
