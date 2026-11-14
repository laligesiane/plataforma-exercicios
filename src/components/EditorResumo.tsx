"use client";

import { fmt } from "@/i18n/config";
import { useDicionario } from "@/i18n/cliente";
import { useActionState, useRef, useState } from "react";
import { EditorDocumento } from "@/components/EditorDocumento";
import { GerarResumoDeMaterial } from "@/components/GerarResumoDeMaterial";
import { MapaMental } from "@/components/MapaMental";
import { Mensagem, type EstadoFormulario } from "@/components/ui/Mensagem";
import { botaoIcone, botaoPrimario, botaoTexto, caixaMarcar, campo, rotulo } from "@/components/ui/estilos";
import { LIMITE_TEMAS } from "@/lib/atividades/modelo";
import { documentoTemConteudo, validarDocumento, type Documento } from "@/lib/documento";
import { mapaDoDocumento } from "@/lib/documento/mapa";
import { cores, LIMITES, novoId, ordemCores, type Cor, type Mapa, type No } from "@/lib/mapas";
import {
  coresResumo,
  documentoDoResumo,
  visibilidadeDoResumo,
  visibilidadesResumo,
  type CorResumo,
  type Resumo,
  type VisibilidadeResumo,
} from "@/lib/resumos";

type AulaOpcao = { id: string; rotulo: string };

/** Onde guardar um resumo novo (a matéria do aluno), quando dá para escolher. Vazio = "Meus resumos". */
type Destino = { nome: string; rotulo: string; vazio: string; opcoes: AulaOpcao[] };

/** Troca o nó no caminho (índices a partir dos ramos) usando `mudar`. */
function atualizarNo(mapa: Mapa, caminho: number[], mudar: (n: No) => No | null): Mapa {
  const andar = (lista: No[], [i, ...resto]: number[]): No[] => {
    const copia = [...lista];
    if (resto.length === 0) {
      const novo = mudar(copia[i]);
      if (novo) copia[i] = novo;
      else copia.splice(i, 1);
    } else {
      copia[i] = { ...copia[i], filhos: andar(copia[i].filhos, resto) };
    }
    return copia;
  };
  return { ...mapa, ramos: andar(mapa.ramos, caminho) as Mapa["ramos"] };
}

function EditorNo({
  no,
  caminho,
  nivel,
  cor,
  aoMudar,
}: {
  no: No;
  caminho: number[];
  nivel: number;
  cor: Cor;
  aoMudar: (caminho: number[], mudar: (n: No) => No | null) => void;
}) {
  const tx = useDicionario().editorResumo;
  const podeFilho = nivel < LIMITES.profundidade && no.filhos.length < LIMITES.filhos;
  return (
    <li>
      <div className="flex items-center gap-2">
        <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: cores[cor].traco }} />
        <input
          value={no.texto}
          maxLength={LIMITES.texto}
          onChange={(e) => aoMudar(caminho, (n) => ({ ...n, texto: e.target.value }))}
          placeholder={nivel === 1 ? tx.ramo : tx.detalhe}
          aria-label={nivel === 1 ? tx.textoRamo : tx.textoDetalhe}
          className={`${campo} py-1.5`}
        />
        {podeFilho && (
          <button
            type="button"
            title={tx.adicionarDetalhe}
            aria-label={tx.adicionarDetalhe}
            className={botaoIcone}
            onClick={() =>
              aoMudar(caminho, (n) => ({ ...n, filhos: [...n.filhos, { id: novoId(), texto: "", filhos: [] }] }))
            }
          >
            +
          </button>
        )}
        <button
          type="button"
          title={tx.remover}
          aria-label={tx.remover}
          className={botaoIcone}
          onClick={() => aoMudar(caminho, () => null)}
        >
          ×
        </button>
      </div>
      {no.filhos.length > 0 && (
        <ul className="mt-2 space-y-2 border-l-2 pl-4" style={{ borderColor: cores[cor].fundo }}>
          {no.filhos.map((f, i) => (
            <EditorNo key={f.id} no={f} caminho={[...caminho, i]} nivel={nivel + 1} cor={cor} aoMudar={aoMudar} />
          ))}
        </ul>
      )}
    </li>
  );
}

/** Editor de resumo (página com títulos e destaques) + mapa mental opcional. Serve ao professor (turma, com aulas) e ao aluno (matéria, sem aulas). */
export function EditorResumo({
  salvar,
  ocultos,
  aulas,
  resumo,
  aulaInicial,
  publicacao,
  comIa = false,
  destino,
}: {
  salvar: (estado: EstadoFormulario, formData: FormData) => Promise<EstadoFormulario>;
  ocultos: Record<string, string>;
  aulas?: AulaOpcao[];
  resumo?: Resumo;
  aulaInicial?: string;
  /** Só no resumo do professor: escolher quem vê (rascunho, turma ou público) e os temas. */
  publicacao?: boolean;
  /** Mostra "Gerar resumo de um PDF, slides ou texto" (só quando a IA está ligada). */
  comIa?: boolean;
  /** Escolher onde guardar (opcional): resumo novo fora de uma matéria. */
  destino?: Destino;
}) {
  const [estado, acao, enviando] = useActionState(salvar, null);
  const d = useDicionario();
  const tx = d.editorResumo;
  const [mapa, setMapa] = useState<Mapa>(resumo?.mapa ?? { centro: "", ramos: [] });
  const [mapaAberto, setMapaAberto] = useState(!!(resumo?.mapa?.centro || resumo?.mapa?.ramos?.length));
  const [docInicial, setDocInicial] = useState(() => documentoDoResumo(resumo ?? { conteudo: null, texto: "" }));
  // Trocar a chave recria o editor com o documento novo (o gerado pela IA).
  const [versaoDoc, setVersaoDoc] = useState(0);
  const docAtual = useRef<Documento>(docInicial);
  const [titulo, setTitulo] = useState(resumo?.titulo ?? "");
  const [aviso, setAviso] = useState("");
  const [cor, setCor] = useState<CorResumo>(resumo?.cor ?? "menta");
  // Resumo novo do professor já nasce para a turma, como era antes; dá para guardar como rascunho.
  const [visibilidade, setVisibilidade] = useState<VisibilidadeResumo>(resumo ? visibilidadeDoResumo(resumo) : "turma");

  const gerarMapa = () => {
    const doc = validarDocumento(docAtual.current);
    const novo = doc ? mapaDoDocumento(doc, titulo) : null;
    if (!novo || novo.ramos.length === 0) {
      setAviso(tx.escrevaComTitulos);
      return;
    }
    const temAlgo = mapa.centro || mapa.ramos.length > 0;
    if (temAlgo && !window.confirm(d.resumo.trocarMapa)) return;
    setMapa(novo);
    setMapaAberto(true);
    setAviso(tx.mapaGeradoAjuste);
  };

  const usarGerado = (novoTitulo: string, conteudo: Documento) => {
    if (
      documentoTemConteudo(validarDocumento(docAtual.current)) &&
      !window.confirm(tx.trocarTexto)
    ) {
      return false;
    }
    docAtual.current = conteudo;
    setDocInicial(conteudo);
    setVersaoDoc((v) => v + 1);
    if (novoTitulo && !titulo.trim()) setTitulo(novoTitulo);
    setAviso("");
    return true;
  };

  const aoMudar = (caminho: number[], mudar: (n: No) => No | null) => setMapa((m) => atualizarNo(m, caminho, mudar));
  const adicionarRamo = () =>
    setMapa((m) => ({
      ...m,
      ramos: [...m.ramos, { id: novoId(), texto: "", filhos: [], cor: ordemCores[m.ramos.length % ordemCores.length] }],
    }));
  const trocarCor = (i: number, cor: Cor) =>
    setMapa((m) => ({ ...m, ramos: m.ramos.map((r, j) => (j === i ? { ...r, cor } : r)) }));

  // Pré-visualização só com o que já tem texto.
  const limpar = (n: No): No | null => {
    if (!n.texto.trim()) return null;
    return { ...n, filhos: n.filhos.flatMap((f) => limpar(f) ?? []) };
  };
  const previa: Mapa = {
    centro: mapa.centro,
    ramos: mapa.ramos.flatMap((r) => {
      const l = limpar(r);
      return l ? [{ ...l, cor: r.cor }] : [];
    }),
  };

  const jaPublicado = !!resumo && resumo.publicado !== false;
  const rotuloSalvar = !publicacao
    ? resumo
      ? tx.salvarResumo
      : tx.criarResumo
    : visibilidade === "rascunho"
      ? tx.salvarRascunho
      : jaPublicado
        ? tx.salvarResumo
        : tx.publicarResumo;

  return (
    <form action={acao} className="space-y-6">
      {Object.entries(ocultos).map(([nome, valor]) => (
        <input key={nome} type="hidden" name={nome} value={valor} />
      ))}
      {resumo && <input type="hidden" name="id" value={resumo.id} />}
      <input type="hidden" name="mapa" value={JSON.stringify(mapa)} />
      <input type="hidden" name="cor" value={cor} />

      {comIa && <GerarResumoDeMaterial aoGerar={usarGerado} aberto={!resumo} />}

      <div className={`grid gap-4 ${aulas || destino ? "sm:grid-cols-2" : ""}`}>
        <div>
          <label htmlFor="titulo" className={rotulo}>
            {tx.titulo}
          </label>
          <input
            id="titulo"
            name="titulo"
            maxLength={200}
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            className={campo}
          />
        </div>
        {aulas && (
        <div>
          <label htmlFor="aula_id" className={rotulo}>
            {tx.aula}
          </label>
          <select id="aula_id" name="aula_id" defaultValue={resumo?.aula_id ?? aulaInicial ?? ""} className={campo}>
            <option value="">{tx.semAula}</option>
            {aulas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.rotulo}
              </option>
            ))}
          </select>
        </div>
        )}
        {destino && (
          <div>
            <label htmlFor={destino.nome} className={rotulo}>
              {destino.rotulo}
            </label>
            <select id={destino.nome} name={destino.nome} defaultValue="" className={campo}>
              <option value="">{destino.vazio}</option>
              {destino.opcoes.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.rotulo}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>


      <div data-cor={cor}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className={rotulo}>{tx.resumo}</p>
          <fieldset className="mb-1.5 flex items-center gap-1.5">
            <legend className="sr-only">{tx.corDestaques}</legend>
            <span aria-hidden className="mr-1 text-sm text-tinta-suave">{tx.corDestaques}</span>
            {(Object.entries(coresResumo) as [CorResumo, (typeof coresResumo)[CorResumo]][]).map(([c, info]) => (
              <button
                key={c}
                type="button"
                title={tx.cores[c]}
                aria-label={fmt(tx.destaquesEm, { cor: tx.cores[c].toLowerCase() })}
                aria-pressed={cor === c}
                onClick={() => setCor(c)}
                className={`size-6 rounded-full outline-offset-2 ${cor === c ? "outline-2 outline-tinta" : ""}`}
                style={{ background: info.amostra }}
              />
            ))}
          </fieldset>
        </div>
        <EditorDocumento key={versaoDoc} nome="conteudo" inicial={docInicial} aoMudar={(d) => (docAtual.current = d)} />
        <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <button type="button" onClick={gerarMapa} className={botaoTexto}>
            {tx.gerarMapa}
          </button>
          {aviso && (
            <span role="status" className="text-sm text-tinta-suave">
              {aviso}
            </span>
          )}
        </div>
      </div>

      <details
        open={mapaAberto}
        onToggle={(e) => setMapaAberto(e.currentTarget.open)}
        className="group rounded-2xl border border-linha p-5"
      >
        <summary className="cursor-pointer list-none text-lg font-bold">
          <span className="mr-2 inline-block text-primaria transition-transform group-open:rotate-90">›</span>
          {tx.mapaMental} <span className="text-sm font-normal text-tinta-suave">{d.comum.opcional}</span>
        </summary>
        <p className="mt-1 text-sm text-tinta-suave">
          {tx.mapaTexto}
        </p>
        <div className="mt-4">
          <label htmlFor="centro" className={rotulo}>
            {tx.temaCentral}
          </label>
          <input
            id="centro"
            value={mapa.centro}
            maxLength={LIMITES.texto}
            onChange={(e) => setMapa((m) => ({ ...m, centro: e.target.value }))}
            placeholder={tx.temaExemplo}
            className={campo}
          />
        </div>
        <ul className="mt-4 space-y-4">
          {mapa.ramos.map((r, i) => (
            <li key={r.id} className="rounded-xl bg-suave p-3">
              <fieldset className="mb-2 flex flex-wrap items-center gap-1.5">
                <legend className="sr-only">{tx.corRamo}</legend>
                {ordemCores.map((c) => (
                  <button
                    key={c}
                    type="button"
                    title={d.cores[c]}
                    aria-label={fmt(d.cursos.corNome, { cor: d.cores[c] })}
                    aria-pressed={r.cor === c}
                    onClick={() => trocarCor(i, c)}
                    className={`size-5 rounded-full outline-offset-2 ${r.cor === c ? "outline-2 outline-tinta" : ""}`}
                    style={{ background: cores[c].traco }}
                  />
                ))}
              </fieldset>
              <ul>
                <EditorNo no={r} caminho={[i]} nivel={1} cor={r.cor} aoMudar={aoMudar} />
              </ul>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-2">
          {mapa.ramos.length < LIMITES.ramos && (
            <button type="button" onClick={adicionarRamo} className={botaoTexto}>
              {tx.adicionarRamo}
            </button>
          )}
          {(mapa.centro || mapa.ramos.length > 0) && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm(tx.excluirMapaPergunta)) {
                  setMapa({ centro: "", ramos: [] });
                }
              }}
              className="text-sm font-bold text-erro underline-offset-4 hover:underline"
            >
              {tx.excluirMapa}
            </button>
          )}
        </div>
        {(previa.centro || previa.ramos.length > 0) && (
          <div className="mt-6">
            <p className="mb-2 text-sm font-bold text-tinta-suave">{aulas ? tx.comoAlunosVeem : tx.previa}</p>
            <MapaMental mapa={previa} />
          </div>
        )}
      </details>

      {publicacao && (
        <section className="space-y-4 rounded-2xl border border-linha p-5 sm:p-6">
          <h2 className="text-lg font-bold">{tx.quemVe}</h2>
          <fieldset className="space-y-2">
            <legend className="sr-only">{tx.quemVeLegenda}</legend>
            {(Object.entries(visibilidadesResumo) as [VisibilidadeResumo, (typeof visibilidadesResumo)[VisibilidadeResumo]][]).map(
              ([valor]) => (
                <label key={valor} className="flex cursor-pointer items-start gap-2.5 rounded-xl bg-suave px-3.5 py-3 text-sm">
                  <input
                    type="radio"
                    name="visibilidade"
                    value={valor}
                    checked={visibilidade === valor}
                    onChange={() => setVisibilidade(valor)}
                    className={`${caixaMarcar} mt-0.5`}
                  />
                  <span>
                    <strong className="font-bold">{tx.visibilidades[valor].nome}.</strong> <span className="text-tinta-suave">{tx.visibilidades[valor].explicacao}</span>
                  </span>
                </label>
              ),
            )}
          </fieldset>
          <div>
            <label htmlFor="temas" className={rotulo}>
              {tx.temas} <span className="font-normal text-tinta-suave">{d.comum.opcional}</span>
            </label>
            <input
              id="temas"
              name="temas"
              defaultValue={(resumo?.temas ?? []).join(", ")}
              maxLength={300}
              placeholder={tx.temasExemplo}
              aria-describedby="temas-ajuda"
              className={campo}
            />
            <p id="temas-ajuda" className="mt-1 text-xs text-tinta-suave">
              {fmt(tx.temasAjuda, { n: LIMITE_TEMAS })}
            </p>
          </div>
          {jaPublicado && resumo?.publico && visibilidade === "publico" && (
            <p className="text-sm">
              {tx.link}{" "}
              <a href={`/resumos/${resumo.id}`} className="font-bold break-all text-primaria hover:underline">
                repasa.com.br/resumos/{resumo.id}
              </a>
            </p>
          )}
        </section>
      )}

      <Mensagem estado={estado} />
      <button type="submit" disabled={enviando} className={botaoPrimario}>
        {enviando ? d.comum.salvando : rotuloSalvar}
      </button>
    </form>
  );
}
