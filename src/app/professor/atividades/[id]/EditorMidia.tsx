"use client";

import { fmt } from "@/i18n/config";
import { useDicionario, useIdioma } from "@/i18n/cliente";
import { useId, useRef, useState } from "react";
import { MidiaExercicio } from "@/components/exercicios/MidiaExercicio";
import { botaoIcone, botaoSecundario, botaoTexto, campo, rotulo } from "@/components/ui/estilos";
import { enviarArquivo, type TipoArquivo } from "@/lib/atividades/enviarMidia";
import { useExemplos } from "./exemplos";
import { ehLinkDeArquivo, enderecoDoVideo, formatosAceitos, LIMITE_ARQUIVO_MB, type Midia } from "@/lib/atividades/midia";

const campoPequeno = campo.replace("py-2.5", "py-2");

/** Botão que abre o seletor de arquivo e envia para o Storage. */
export function BotaoEnviar({
  tipo,
  texto,
  onEnviado,
  className = botaoSecundario,
}: {
  tipo: TipoArquivo;
  texto: string;
  onEnviado: (url: string) => void;
  className?: string;
}) {
  const entrada = useRef<HTMLInputElement>(null);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const t = useDicionario().editorAtividade;

  async function aoEscolher(arquivo: File | undefined) {
    if (!arquivo) return;
    setErro(null);
    setEnviando(true);
    const resultado = await enviarArquivo(arquivo, tipo);
    setEnviando(false);
    if (entrada.current) entrada.current.value = "";
    if ("erro" in resultado) setErro(resultado.erro);
    else onEnviado(resultado.url);
  }

  return (
    <span className="inline-flex flex-col gap-1">
      <input
        ref={entrada}
        type="file"
        accept={formatosAceitos[tipo].join(",")}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => aoEscolher(e.target.files?.[0])}
      />
      <button type="button" disabled={enviando} onClick={() => entrada.current?.click()} className={className}>
        {enviando ? t.enviando : texto}
      </button>
      {erro && (
        <span role="alert" className="text-sm font-semibold text-erro">
          {erro}
        </span>
      )}
    </span>
  );
}

/** Imagem, áudio ou vídeo do topo do exercício (opcional). */
export function EditorMidia({ midia, onChange }: { midia?: Midia; onChange: (midia: Midia | undefined) => void }) {
  const ex = useExemplos();
  const id = useId();
  const d = useDicionario();
  const t = d.editorAtividade;
  const nomes = d.rotulos.midias;
  const idiomaDoSite = useIdioma();

  if (!midia) {
    return (
      <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
        <span className="font-bold text-tinta-suave">{t.midiaOpcional}</span>
        {(Object.keys(nomes) as Midia["tipo"][]).map((tipo) => (
          <button key={tipo} type="button" onClick={() => onChange({ tipo, url: "" })} className={botaoSecundario}>
            + {nomes[tipo]}
          </button>
        ))}
      </div>
    );
  }

  const linkValido = midia.tipo === "video" ? enderecoDoVideo(midia.url) !== null : ehLinkDeArquivo(midia.url);
  const aviso =
    midia.url.trim() && !linkValido
      ? midia.tipo === "video"
        ? t.linkVideoErro
        : t.linkHttpsErro
      : null;

  return (
    <div className="mt-5 rounded-xl bg-suave p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="font-bold">{fmt(t.midiaDoExercicio, { tipo: idiomaDoSite === "en" ? nomes[midia.tipo].toLowerCase() : nomes[midia.tipo] })}</span>
        <button type="button" onClick={() => onChange(undefined)} aria-label={t.removerMidia} className={botaoIcone}>
          ✕
        </button>
      </div>

      <div className="space-y-3">
        {midia.tipo !== "video" && (
          <div className="flex flex-wrap items-center gap-3">
            <BotaoEnviar
              tipo={midia.tipo}
              texto={midia.url ? (midia.tipo === "imagem" ? t.trocarImagem : t.trocarAudio) : midia.tipo === "imagem" ? t.enviarImagem : t.enviarAudio}
              onEnviado={(url) => onChange({ ...midia, url })}
            />
            <span className="text-sm text-tinta-suave">{fmt(t.ateMb, { n: LIMITE_ARQUIVO_MB })}</span>
          </div>
        )}

        <div>
          <label htmlFor={`${id}-url`} className={rotulo}>
            {midia.tipo === "video" ? t.linkVideo : t.linkArquivo}
          </label>
          <input
            id={`${id}-url`}
            value={midia.url}
            onChange={(e) => onChange({ ...midia, url: e.target.value })}
            placeholder={midia.tipo === "video" ? "https://www.youtube.com/watch?v=…" : "https://…"}
            inputMode="url"
            className={`${campoPequeno} bg-fundo`}
          />
          {aviso && <p className="mt-1 text-sm font-semibold text-erro">{aviso}</p>}
        </div>

        <div>
          <label htmlFor={`${id}-legenda`} className={rotulo}>
            {midia.tipo === "imagem" ? t.descricaoImagem : t.legenda} <span className="font-normal text-tinta-suave">{d.comum.opcional}</span>
          </label>
          <input
            id={`${id}-legenda`}
            value={midia.legenda ?? ""}
            onChange={(e) => onChange({ ...midia, legenda: e.target.value })}
            placeholder={midia.tipo === "imagem" ? ex.legendaImagem : ex.legenda}
            maxLength={300}
            className={`${campoPequeno} bg-fundo`}
          />
        </div>

        {linkValido && (
          <div className="rounded-xl bg-fundo p-3">
            <MidiaExercicio midia={{ ...midia, url: midia.url.trim() }} />
          </div>
        )}
      </div>
    </div>
  );
}

/** Imagem opcional de um cartão do classificar. */
export function ImagemDoCartao({ imagem, onChange }: { imagem?: string; onChange: (imagem: string | undefined) => void }) {
  const t = useDicionario().editorAtividade;
  if (!imagem) {
    return <BotaoEnviar tipo="imagem" texto={t.imagemCartao} onEnviado={onChange} className={botaoTexto} />;
  }
  return (
    <div className="flex items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element -- prévia da imagem enviada */}
      <img src={imagem} alt="" className="size-14 rounded-lg bg-suave object-cover" />
      <BotaoEnviar tipo="imagem" texto={t.trocar} onEnviado={onChange} className={botaoTexto} />
      <button type="button" onClick={() => onChange(undefined)} className={botaoTexto}>
        {t.tirarImagem}
      </button>
    </div>
  );
}
