"use client";

import { fmt } from "@/i18n/config";
import { useDicionario } from "@/i18n/cliente";
import { CampoData } from "@/components/ui/CampoData";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { AulaAtividade } from "@/components/exercicios/AulaAtividade";
import { CabecalhoAtividade } from "@/components/exercicios/CabecalhoAtividade";
import { botaoIcone, botaoPrimario, botaoSecundario, botaoTexto, caixaMarcar, campo, rotulo } from "@/components/ui/estilos";
import {
  LIMITE_TEMAS,
  limparExercicio,
  niveis,
  novoExercicio,
  novoId,
  novoItemArrastar,
  novoItemClassificar,
  novoItemLacuna,
  novoItemMultiplaEscolha,
  novoItemProducao,
  novoItemRelacionar,
  normalizarTemas,
  ehLinkKahoot,
  problemasDaAtividade,
  type Atividade,
  type Categoria,
  type Etapa,
  type Exercicio,
  type Nivel,
  type TipoExercicio,
} from "@/lib/atividades/modelo";
import { idiomaNaMateria, idiomas } from "@/lib/idiomas";
import { conversoes, converterExercicio } from "@/lib/atividades/converter";
import { ExemplosDoEditor, useExemplos } from "./exemplos";
import { AvisoMateriaIdioma } from "../../AvisoMateriaIdioma";
import { ColarItens } from "./ColarItens";
import { sugestoesMateria } from "@/lib/turmas";
import { apagarAtividade, salvarAtividade, type ResultadoSalvar } from "../actions";
import {
  CabecalhoItem,
  EditorArrastar,
  EditorClassificar,
  EditorLacuna,
  EditorMultipla,
  EditorProducao,
  EditorRelacionar,
  ListaCurta,
  trocar,
} from "./EditorItens";
import { EditorMidia } from "./EditorMidia";

type Turma = { id: string; nome: string };

type Props = {
  inicial: Atividade;
  exerciciosIniciais: Exercicio[];
  turmas: Turma[];
  turmasIniciais: string[];
};

/** Deixa a atividade coerente com o tipo escolhido: idioma (sem matéria) ou matéria (sem idiomas). */
function paraSalvar(a: Atividade, tipo: "idioma" | "materia"): Atividade {
  if (tipo === "materia") return { ...a, idioma_ensinado: null, idioma_instrucao: null };
  return { ...a, materia: "", idioma_ensinado: a.idioma_ensinado ?? "es", idioma_instrucao: a.idioma_instrucao ?? "pt" };
}

export function mover<T>(lista: T[], indice: number, direcao: -1 | 1) {
  const alvo = indice + direcao;
  if (alvo < 0 || alvo >= lista.length) return lista;
  const nova = [...lista];
  [nova[indice], nova[alvo]] = [nova[alvo], nova[indice]];
  return nova;
}

export function EditorAtividade({ inicial, exerciciosIniciais, turmas, turmasIniciais }: Props) {
  const [atividade, setAtividade] = useState(inicial);
  const [exercicios, setExercicios] = useState(exerciciosIniciais);
  const [turmasMarcadas, setTurmasMarcadas] = useState(turmasIniciais);
  const [modo, setModo] = useState<"editar" | "ver">("editar");
  const [alterado, setAlterado] = useState(false);
  const [resultado, setResultado] = useState<ResultadoSalvar | null>(null);
  const [salvando, iniciarSalvar] = useTransition();
  const [publicadaSalva, setPublicadaSalva] = useState(inicial.publicada);
  const [tipo, setTipo] = useState<"idioma" | "materia">(inicial.materia.trim() ? "materia" : "idioma");
  const atual = paraSalvar(atividade, tipo);
  // O texto do campo fica como o professor digitou; os temas valem a partir dele.
  const [temasTexto, setTemasTexto] = useState((inicial.temas ?? []).join(", "));
  const d = useDicionario();
  const t = d.editorAtividade;

  useEffect(() => {
    if (!alterado) return;
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [alterado]);

  function mudar() {
    setAlterado(true);
    setResultado(null);
  }

  function editarAtividade<K extends keyof Atividade>(campoAlterado: K, valor: Atividade[K]) {
    setAtividade((a) => ({ ...a, [campoAlterado]: valor }));
    mudar();
  }

  function editarExercicio(indice: number, novo: Exercicio) {
    setExercicios((lista) => lista.map((e, i) => (i === indice ? novo : e)));
    mudar();
  }

  function adicionarExercicio(tipo: TipoExercicio) {
    setExercicios((lista) => [...lista, novoExercicio(tipo)]);
    mudar();
  }

  function salvar(publicar = atividade.publicada) {
    const dados = { ...atual, publicada: publicar };
    iniciarSalvar(async () => {
      let r: ResultadoSalvar;
      try {
        r = await salvarAtividade({ atividade: dados, exercicios, turmas: turmasMarcadas });
      } catch {
        r = { ok: false, erro: t.semConexao };
      }
      setResultado(r);
      if (r.ok) {
        setAtividade(dados);
        setPublicadaSalva(publicar);
        setAlterado(false);
      }
    });
  }

  const problemas = problemasDaAtividade(atividade.titulo, exercicios.map(limparExercicio));
  const linkPublico = `/atividades/${atividade.id}`;

  return (
    <ExemplosDoEditor tipo={tipo}>
    <div className="pb-28">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/professor/atividades" className="text-sm font-bold text-primaria hover:underline">
          ← {t.voltar}
        </Link>
        <div className="flex rounded-full bg-suave p-1 text-sm font-bold" role="tablist">
          {(["editar", "ver"] as const).map((m) => (
            <button
              key={m}
              role="tab"
              aria-selected={modo === m}
              onClick={() => setModo(m)}
              className={`rounded-full px-4 py-1.5 transition-colors ${modo === m ? "bg-fundo text-tinta shadow-sm" : "text-tinta-suave"}`}
            >
              {m === "editar" ? t.editar : t.verComoAluno}
            </button>
          ))}
        </div>
      </div>

      {modo === "ver" ? (
        <div className="mt-6">
          <Previa atividade={atual} exercicios={exercicios.map(limparExercicio)} />
        </div>
      ) : (
        // No desktop: exercícios à esquerda e, numa coluna fixa à direita, o índice dos exercícios e quem vê a atividade.
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="min-w-0 space-y-6">
          <section className="space-y-4 rounded-2xl border border-linha p-5 sm:p-6">
            <div>
              <label htmlFor="titulo" className={rotulo}>
                {t.tituloCampo}
              </label>
              <input
                id="titulo"
                value={atividade.titulo}
                onChange={(e) => editarAtividade("titulo", e.target.value)}
                placeholder={tipo === "materia" ? t.tituloMateria : t.tituloIdioma}
                className={`${campo} text-lg font-bold`}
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
                  <button
                    key={valor}
                    type="button"
                    aria-pressed={tipo === valor}
                    onClick={() => {
                      setTipo(valor);
                      mudar();
                    }}
                    className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold transition-colors ${tipo === valor ? "border-primaria bg-primaria-suave text-primaria" : "border-linha text-tinta-suave hover:border-tinta"}`}
                  >
                    {texto}
                  </button>
                ))}
              </div>
            </fieldset>
            {tipo === "idioma" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="nivel" className={rotulo}>
                    {t.nivel}
                  </label>
                  <select
                    id="nivel"
                    value={atividade.nivel}
                    onChange={(e) => editarAtividade("nivel", e.target.value as Nivel)}
                    className={campo}
                  >
                    {niveis.map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="categoria" className={rotulo}>
                    {t.tema}
                  </label>
                  <select
                    id="categoria"
                    value={atividade.categoria}
                    onChange={(e) => editarAtividade("categoria", e.target.value as Categoria)}
                    className={campo}
                  >
                    {Object.entries(d.rotulos.categorias).map(([valor, nome]) => (
                      <option key={valor} value={valor}>
                        {nome}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="idioma_ensinado" className={rotulo}>
                    {t.idiomaEnsinado}
                  </label>
                  <select
                    id="idioma_ensinado"
                    value={atual.idioma_ensinado ?? "es"}
                    onChange={(e) => editarAtividade("idioma_ensinado", e.target.value)}
                    className={campo}
                  >
                    {Object.entries(idiomas).map(([codigo, nome]) => (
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
                  <select
                    id="idioma_instrucao"
                    value={atual.idioma_instrucao ?? "pt"}
                    onChange={(e) => editarAtividade("idioma_instrucao", e.target.value)}
                    className={campo}
                  >
                    {Object.entries(idiomas).map(([codigo, nome]) => (
                      <option key={codigo} value={codigo}>
                        {nome}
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
                  value={atividade.materia}
                  onChange={(e) => editarAtividade("materia", e.target.value)}
                  list="sugestoes-materia"
                  maxLength={60}
                  placeholder={t.materiaExemplo}
                  className={campo}
                />
                <AvisoMateriaIdioma
                  idioma={idiomaNaMateria(atividade.materia)}
                  onUsarIdioma={(codigo) => {
                    setAtividade((a) => ({ ...a, idioma_ensinado: codigo, idioma_instrucao: a.idioma_instrucao ?? "pt" }));
                    setTipo("idioma");
                    mudar();
                  }}
                />
                <datalist id="sugestoes-materia">
                  {sugestoesMateria.map((m) => (
                    <option key={m} value={m} />
                  ))}
                </datalist>
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="etapa" className={rotulo}>
                  {t.etapa}
                </label>
                <select
                  id="etapa"
                  value={atividade.etapa ?? ""}
                  onChange={(e) => editarAtividade("etapa", e.target.value as Etapa | "")}
                  className={campo}
                >
                  <option value="">{t.naoInformar}</option>
                  {Object.entries(d.rotulos.etapas).map(([valor, nome]) => (
                    <option key={valor} value={valor}>
                      {nome}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="temas" className={rotulo}>
                  {t.temas}
                </label>
                <input
                  id="temas"
                  value={temasTexto}
                  onChange={(e) => {
                    setTemasTexto(e.target.value);
                    editarAtividade("temas", normalizarTemas(e.target.value));
                  }}
                  maxLength={300}
                  placeholder={t.temasExemplo}
                  aria-describedby="temas-ajuda"
                  className={campo}
                />
                <p id="temas-ajuda" className="mt-1 text-xs text-tinta-suave">
                  {fmt(t.temasAjuda, { n: LIMITE_TEMAS })}
                </p>
              </div>
            </div>
            <div>
              <label htmlFor="explicacao" className={rotulo}>
                {t.explicacao}
              </label>
              <textarea
                id="explicacao"
                value={atividade.explicacao}
                onChange={(e) => editarAtividade("explicacao", e.target.value)}
                rows={4}
                placeholder={tipo === "materia" ? t.explicacaoMateria : t.explicacaoIdioma}
                className={campo}
              />
            </div>
          </section>

          {exercicios.map((exercicio, i) => (
            <EditorExercicio
              key={exercicio.id}
              numero={i + 1}
              total={exercicios.length}
              exercicio={exercicio}
              onChange={(novo) => editarExercicio(i, novo)}
              onMover={(d) => {
                setExercicios((lista) => mover(lista, i, d));
                mudar();
              }}
              onCopiar={(novo) => {
                setExercicios((lista) => [...lista.slice(0, i + 1), novo, ...lista.slice(i + 1)]);
                mudar();
              }}
              onRemover={() => {
                if (!confirm(fmt(t.apagarExercicio, { n: i + 1 }))) return;
                setExercicios((lista) => lista.filter((_, j) => j !== i));
                mudar();
              }}
            />
          ))}

          <section className="rounded-2xl border-2 border-dashed border-linha p-5 text-center">
            <p className="font-bold">{t.adicionarExercicio}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {(Object.entries(d.rotulos.tipos) as [TipoExercicio, string][]).map(([tipo, nome]) => (
                <button key={tipo} type="button" onClick={() => adicionarExercicio(tipo)} className={botaoSecundario}>
                  + {nome}
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-tinta-suave">{t.midiaDica}</p>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-6 lg:max-h-[calc(100vh-9rem)] lg:overflow-y-auto">
          {exercicios.length > 0 && (
            <nav aria-label={t.indiceExercicios} className="hidden rounded-2xl bg-suave p-5 lg:block">
              <h2 className="text-sm font-bold tracking-wide text-tinta-suave uppercase">{t.indiceExercicios}</h2>
              <ol className="mt-2 space-y-1 text-sm">
                {exercicios.map((e, i) => (
                  <li key={e.id}>
                    <a href={`#exercicio-${i + 1}`} className="-mx-2 flex gap-2 rounded-lg px-2 py-1 hover:bg-fundo hover:text-primaria">
                      <span className="font-bold text-tinta-suave tabular-nums">{i + 1}.</span>
                      <span className="min-w-0 truncate">{e.titulo?.trim() || d.rotulos.tipos[e.tipo]}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <section className="space-y-4 rounded-2xl border border-linha p-5 sm:p-6">
            <h2 className="text-lg font-bold">{t.quemPode}</h2>
            <div>
              <span className={rotulo}>{t.turmas}</span>
              {turmas.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {turmas.map((turma) => {
                    const marcada = turmasMarcadas.includes(turma.id);
                    return (
                      <label
                        key={turma.id}
                        className={`flex cursor-pointer items-center gap-2 rounded-full border-2 px-4 py-1.5 text-sm font-bold ${marcada ? "border-primaria bg-primaria-suave text-primaria" : "border-linha"}`}
                      >
                        <input
                          type="checkbox"
                          checked={marcada}
                          onChange={(e) => {
                            setTurmasMarcadas((t) => (e.target.checked ? [...t, turma.id] : t.filter((x) => x !== turma.id)));
                            mudar();
                          }}
                          className="sr-only"
                        />
                        {marcada ? "✓ " : ""}
                        {turma.nome}
                      </label>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-tinta-suave">
                  {t.semTurmas} <Link href="/professor" className="font-bold text-primaria hover:underline">{t.criarTurma}</Link>
                </p>
              )}
              <p className="mt-2 text-xs text-tinta-suave">{t.turmasAjuda}</p>
            </div>
            <div>
              <label htmlFor="prazo" className={rotulo}>
                {t.prazo} <span className="font-normal text-tinta-suave">{d.comum.opcional}</span>
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <div className="w-56">
                  <CampoData id="prazo" value={atividade.prazo ?? ""} onChange={(v) => editarAtividade("prazo", v || null)} />
                </div>
                {atividade.prazo && (
                  <button type="button" onClick={() => editarAtividade("prazo", null)} className={botaoTexto}>
                    {t.tirarPrazo}
                  </button>
                )}
              </div>
              <p className="mt-2 text-xs text-tinta-suave">{t.prazoAjuda}</p>
            </div>
            <label className="flex items-start gap-2.5 rounded-xl bg-suave px-3.5 py-3 text-sm">
              <input
                type="checkbox"
                checked={atividade.publica}
                onChange={(e) => editarAtividade("publica", e.target.checked)}
                className={`${caixaMarcar} mt-0.5`}
              />
              <span>
                <strong className="font-bold">{t.publica}</strong> <span className="text-tinta-suave">{t.publicaTexto}</span>
              </span>
            </label>
            {publicadaSalva && atividade.publica && !alterado && (
              <p className="text-sm">
                {t.link} <Link href={linkPublico} className="font-bold break-all text-primaria hover:underline">repasa.com.br{linkPublico}</Link>
              </p>
            )}
          </section>

          <form
            action={apagarAtividade}
            onSubmit={(e) => {
              if (!confirm(t.apagarPergunta)) e.preventDefault();
            }}
            className="text-center"
          >
            <input type="hidden" name="id" value={atividade.id} />
            <button type="submit" className="text-sm font-bold text-erro hover:underline">
              {t.apagar}
            </button>
          </form>
        </aside>
        </div>
      )}

      <BarraSalvar
        publicada={publicadaSalva}
        alterado={alterado}
        salvando={salvando}
        resultado={resultado}
        problemas={problemas}
        onSalvar={() => salvar()}
        onPublicar={() => salvar(true)}
        onDespublicar={() => salvar(false)}
      />
    </div>
    </ExemplosDoEditor>
  );
}

export function EditorExercicio({
  numero,
  total,
  exercicio,
  onChange,
  onMover,
  onCopiar,
  onRemover,
  semMidia = false,
}: {
  numero: number;
  total: number;
  exercicio: Exercicio;
  onChange: (e: Exercicio) => void;
  onMover: (direcao: -1 | 1) => void;
  onCopiar: (novo: Exercicio) => void;
  onRemover: () => void;
  /** Esconde imagem/áudio/vídeo (o aluno não envia mídia). */
  semMidia?: boolean;
}) {
  const destinos = conversoes[exercicio.tipo] ?? [];
  const d = useDicionario();
  const t = d.editorAtividade;
  const tipos = d.rotulos.tipos;
  const rotuloDoItem: Record<TipoExercicio, string> = {
    lacuna: t.rotuloItem.item,
    multipla_escolha: t.rotuloItem.item,
    arrastar: t.rotuloItem.item,
    classificar: t.rotuloItem.cartao,
    relacionar: t.rotuloItem.par,
    producao: t.rotuloItem.proposta,
    kahoot: t.rotuloItem.item,
  };
  function moverItem(i: number, d: -1 | 1) {
    onChange({ ...exercicio, itens: mover(exercicio.itens as never[], i, d) } as Exercicio);
  }
  function removerItem(i: number) {
    onChange({ ...exercicio, itens: exercicio.itens.filter((_, j) => j !== i) } as Exercicio);
  }

  return (
    <section id={`exercicio-${numero}`} className="scroll-mt-6 rounded-2xl border border-linha p-5 sm:p-6">
      <header className="mb-4 flex items-center gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primaria-suave text-sm font-extrabold text-primaria">
          {numero}
        </span>
        <span className="flex-1 text-sm font-bold text-tinta-suave">{tipos[exercicio.tipo]}</span>
        {destinos.length > 0 && (
          <select
            value=""
            aria-label={t.copiarAria}
            title={t.copiarTitulo}
            onChange={(e) => {
              const novo = converterExercicio(exercicio, e.target.value as TipoExercicio);
              if (!novo || novo.itens.length === 0) {
                alert(t.copiarVazio);
                return;
              }
              onCopiar(novo);
            }}
            className="max-w-40 rounded-lg border border-linha bg-fundo px-2 py-1 text-xs font-bold text-tinta-suave"
          >
            <option value="">{t.copiarComo}</option>
            {destinos.map((t) => (
              <option key={t} value={t}>
                {tipos[t]}
              </option>
            ))}
          </select>
        )}
        <button type="button" onClick={() => onMover(-1)} disabled={numero === 1} aria-label={t.subirExercicio} className={botaoIcone}>
          ↑
        </button>
        <button type="button" onClick={() => onMover(1)} disabled={numero === total} aria-label={t.descerExercicio} className={botaoIcone}>
          ↓
        </button>
        <button type="button" onClick={onRemover} aria-label={t.apagarExercicioAria} className={botaoIcone}>
          ✕
        </button>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`titulo-${exercicio.id}`} className={rotulo}>
            {t.tituloExercicio}
          </label>
          <input
            id={`titulo-${exercicio.id}`}
            value={exercicio.titulo}
            onChange={(e) => onChange({ ...exercicio, titulo: e.target.value })}
            className={campo}
          />
        </div>
        <div>
          <label htmlFor={`instrucoes-${exercicio.id}`} className={rotulo}>
            {t.instrucoes}
          </label>
          <input
            id={`instrucoes-${exercicio.id}`}
            value={exercicio.instrucoes}
            onChange={(e) => onChange({ ...exercicio, instrucoes: e.target.value })}
            className={campo}
          />
        </div>
      </div>

      {!semMidia && (
        <EditorMidia
          midia={exercicio.midia}
          onChange={(midia) => {
            const { midia: _antiga, ...resto } = exercicio;
            void _antiga;
            onChange((midia ? { ...resto, midia } : resto) as Exercicio);
          }}
        />
      )}

      <ExtrasDoExercicio exercicio={exercicio} onChange={onChange} />

      {exercicio.tipo !== "kahoot" && (
        <>
          <div className="mt-5 space-y-4">
            {exercicio.itens.map((item, i) => (
              <div key={item.id} className="rounded-xl border border-linha p-4">
                <CabecalhoItem
                  numero={i + 1}
                  total={exercicio.itens.length}
                  rotulo={rotuloDoItem[exercicio.tipo]}
                  onMover={(d) => moverItem(i, d)}
                  onRemover={() => removerItem(i)}
                />
                <EditorDoItem exercicio={exercicio} indice={i} onChange={onChange} />
              </div>
            ))}
          </div>

          <button type="button" onClick={() => onChange(comItemNovo(exercicio))} className={`${botaoSecundario} mt-4`}>
            + {rotuloDoItem[exercicio.tipo]}
          </button>
          <ColarItens exercicio={exercicio} onChange={onChange} />
        </>
      )}
    </section>
  );
}

function comItemNovo(e: Exercicio): Exercicio {
  switch (e.tipo) {
    case "lacuna":
      return { ...e, itens: [...e.itens, novoItemLacuna()] };
    case "multipla_escolha":
      return { ...e, itens: [...e.itens, novoItemMultiplaEscolha()] };
    case "arrastar":
      return { ...e, itens: [...e.itens, novoItemArrastar()] };
    case "classificar":
      return { ...e, itens: [...e.itens, novoItemClassificar()] };
    case "relacionar":
      return { ...e, itens: [...e.itens, novoItemRelacionar()] };
    case "producao":
      return { ...e, itens: [...e.itens, novoItemProducao(e.itens.at(-1)?.modo)] };
    case "kahoot":
      return e;
  }
}

/** Troca o item na posição indicada, mantendo o tipo do exercício. */
function EditorDoItem({ exercicio, indice, onChange }: { exercicio: Exercicio; indice: number; onChange: (e: Exercicio) => void }) {
  switch (exercicio.tipo) {
    case "lacuna":
      return <EditorLacuna item={exercicio.itens[indice]} onChange={(novo) => onChange({ ...exercicio, itens: trocar(exercicio.itens, indice, novo) })} />;
    case "multipla_escolha":
      return <EditorMultipla item={exercicio.itens[indice]} onChange={(novo) => onChange({ ...exercicio, itens: trocar(exercicio.itens, indice, novo) })} />;
    case "arrastar":
      return <EditorArrastar item={exercicio.itens[indice]} onChange={(novo) => onChange({ ...exercicio, itens: trocar(exercicio.itens, indice, novo) })} />;
    case "classificar":
      return (
        <EditorClassificar
          item={exercicio.itens[indice]}
          colunas={exercicio.colunas}
          onChange={(novo) => onChange({ ...exercicio, itens: trocar(exercicio.itens, indice, novo) })}
        />
      );
    case "relacionar":
      return <EditorRelacionar item={exercicio.itens[indice]} onChange={(novo) => onChange({ ...exercicio, itens: trocar(exercicio.itens, indice, novo) })} />;
    case "producao":
      return <EditorProducao item={exercicio.itens[indice]} onChange={(novo) => onChange({ ...exercicio, itens: trocar(exercicio.itens, indice, novo) })} />;
    case "kahoot":
      return null;
  }
}

/** Partes do exercício que não são itens: palavras extras do banco e colunas. */
function ExtrasDoExercicio({ exercicio, onChange }: { exercicio: Exercicio; onChange: (e: Exercicio) => void }) {
  const ex = useExemplos();
  const t = useDicionario().editorAtividade;
  if (exercicio.tipo === "kahoot") {
    const preenchido = exercicio.link.trim() !== "";
    return (
      <div className="mt-5">
        <label htmlFor={`kahoot-${exercicio.id}`} className={rotulo}>
          {t.linkKahoot}
        </label>
        <input
          id={`kahoot-${exercicio.id}`}
          value={exercicio.link}
          onChange={(e) => onChange({ ...exercicio, link: e.target.value })}
          inputMode="url"
          placeholder="https://kahoot.it/challenge/…"
          className={campo}
        />
        {preenchido && !ehLinkKahoot(exercicio.link) ? (
          <p className="mt-1 text-sm font-semibold text-erro">{t.kahootErro}</p>
        ) : (
          <p className="mt-1 text-sm text-tinta-suave">
            {t.kahootAjuda}
          </p>
        )}
      </div>
    );
  }
  if (exercicio.tipo === "arrastar") {
    return (
      <div className="mt-5">
        <ListaCurta
          rotuloTexto={t.palavrasExtras}
          dica={t.palavrasExtrasDica}
          valores={exercicio.palavrasExtras}
          onChange={(palavrasExtras) => onChange({ ...exercicio, palavrasExtras })}
          exemplo={ex.palavraExtra}
          textoAdicionar={t.palavraExtra}
        />
      </div>
    );
  }
  if (exercicio.tipo === "classificar") {
    return (
      <div className="mt-5 rounded-xl bg-suave p-4">
        <span className={rotulo}>{t.colunas}</span>
        <div className="flex flex-wrap gap-2">
          {exercicio.colunas.map((coluna, i) => (
            <div key={coluna.id} className="flex items-center gap-1">
              <input
                value={coluna.nome}
                onChange={(e) => onChange({ ...exercicio, colunas: trocar(exercicio.colunas, i, { ...coluna, nome: e.target.value }) })}
                placeholder={ex.colunas[i === 0 ? 0 : 1]}
                aria-label={fmt(t.nomeColuna, { n: i + 1 })}
                className="w-40 rounded-xl border-2 border-linha bg-fundo px-3 py-1.5 font-bold outline-none focus:border-primaria"
              />
              <button
                type="button"
                disabled={exercicio.colunas.length <= 2}
                onClick={() =>
                  onChange({
                    ...exercicio,
                    colunas: exercicio.colunas.filter((c) => c.id !== coluna.id),
                    itens: exercicio.itens.map((it) => (it.colunaId === coluna.id ? { ...it, colunaId: "" } : it)),
                  })
                }
                aria-label={t.removerColuna}
                className={botaoIcone}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        {exercicio.colunas.length < 4 && (
          <button
            type="button"
            onClick={() => onChange({ ...exercicio, colunas: [...exercicio.colunas, { id: novoId(), nome: "" }] })}
            className={`${botaoTexto} mt-2`}
          >
            {t.coluna}
          </button>
        )}
      </div>
    );
  }
  return null;
}

function Previa({ atividade, exercicios }: { atividade: Atividade; exercicios: Exercicio[] }) {
  const t = useDicionario().editorAtividade;
  return (
    <div>
      <p className="mb-4 rounded-xl bg-aviso-fundo px-3.5 py-2.5 text-sm">
        {t.previa}
      </p>
      <CabecalhoAtividade atividade={atividade} />
      <div className="mt-6">
        <AulaAtividade exercicios={exercicios} comBarra={false} />
      </div>
    </div>
  );
}

function BarraSalvar({
  publicada,
  alterado,
  salvando,
  resultado,
  problemas,
  onSalvar,
  onPublicar,
  onDespublicar,
}: {
  publicada: boolean;
  alterado: boolean;
  salvando: boolean;
  resultado: ResultadoSalvar | null;
  problemas: string[];
  onSalvar: () => void;
  onPublicar: () => void;
  onDespublicar: () => void;
}) {
  const [verProblemas, setVerProblemas] = useState(false);
  const t = useDicionario().editorAtividade;
  const erro = resultado && !resultado.ok ? resultado : null;
  const listaProblemas = erro?.problemas ?? (verProblemas ? problemas : []);

  let estado = publicada ? t.publicada : t.rascunho;
  if (salvando) estado = t.salvando;
  else if (alterado) estado = t.naoSalvas;
  else if (resultado?.ok) estado = publicada ? t.publicadaSalva : t.rascunhoSalvo;

  return (
    <div className="fixed inset-x-0 bottom-0 z-10 border-t border-linha bg-fundo/95 backdrop-blur">
      <div className="mx-auto max-w-3xl px-4 py-3">
        {erro && <p role="alert" className="mb-2 text-sm font-semibold text-erro">{erro.erro}</p>}
        {listaProblemas.length > 0 && (
          <ul className="mb-2 max-h-32 list-disc space-y-0.5 overflow-y-auto pl-5 text-sm text-tinta-suave">
            {listaProblemas.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className={`text-sm font-bold ${alterado ? "text-aviso" : "text-tinta-suave"}`}>
            {publicada && !alterado && !salvando ? "● " : ""}
            {estado}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {publicada ? (
              <button type="button" onClick={onDespublicar} disabled={salvando} className={botaoSecundario}>
                {t.voltarRascunho}
              </button>
            ) : (
              <button type="button" onClick={onSalvar} disabled={salvando || !alterado} className={botaoSecundario}>
                {t.salvarRascunho}
              </button>
            )}
            {publicada ? (
              <button type="button" onClick={onSalvar} disabled={salvando || !alterado} className={botaoPrimario}>
                {t.salvar}
              </button>
            ) : (
              <button
                type="button"
                onClick={problemas.length > 0 ? () => setVerProblemas(true) : onPublicar}
                disabled={salvando}
                className={botaoPrimario}
              >
                {t.publicar}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
