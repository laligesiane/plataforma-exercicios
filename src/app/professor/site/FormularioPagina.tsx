"use client";

import { fmt } from "@/i18n/config";
import { useDicionario } from "@/i18n/cliente";
import Link from "next/link";
import { useActionState, useState } from "react";
import { IconeRede } from "@/components/IconeRede";
import { Mensagem } from "@/components/ui/Mensagem";
import { botaoPrimario, caixaMarcar, campo, rotulo } from "@/components/ui/estilos";
import {
  formatarTelefone,
  infoRedes,
  lerModelo,
  MAX_MENSAGEM_WHATSAPP,
  MODALIDADES,
  MODELOS,
  normalizarApelido,
  REDES,
  type ModeloPagina,
  type Rede,
} from "@/lib/paginaProfessor";
import { coresResumo, lerCorResumo } from "@/lib/resumos";
import { salvarPaginaProfessor } from "./actions";

export type PaginaSalva = {
  apelido: string;
  nome: string;
  bio: string;
  materias: string;
  contato: string;
  publicada: boolean;
  // Campos da 0038: podem faltar enquanto o SQL não roda.
  destaque?: string;
  ensina_desde?: number | null;
  formacao?: string;
  modalidade?: string;
  cidade?: string;
  cor?: string;
  // Campos da 0045.
  modelo?: string;
  mensagem_whatsapp?: string;
  // Campo da 0046.
  na_busca?: boolean;
} & Partial<Record<Rede, string>>;

/** Prefixo mostrado antes do campo, para o professor ver que só precisa do usuário. */
const prefixos: Record<Rede, string> = {
  whatsapp: "",
  instagram: "@",
  tiktok: "@",
  facebook: "facebook.com/",
  youtube: "@",
};

/** WhatsApp salvo como 5511912345678 volta para o campo como (11) 91234-5678. */
function valorInicial(rede: Rede, valor = "") {
  if (rede !== "whatsapp" || !valor) return valor;
  return valor.startsWith("55") ? formatarTelefone(valor) : `+${valor}`;
}

/** Desenho pequeno de cada modelo, para o professor ver onde a foto fica. */
function Miniatura({ modelo }: { modelo: ModeloPagina }) {
  const linha = (largura: string) => <span className={`block h-1.5 rounded-full bg-linha ${largura}`} />;
  const foto = "bg-primaria/60";
  return (
    <span aria-hidden className="block h-20 overflow-hidden rounded-xl border border-linha bg-fundo p-2">
      {modelo === "classico" && (
        <span className="flex h-full flex-col gap-1.5">
          <span className="flex items-center gap-1.5">
            <span className={`size-6 shrink-0 rounded-full ${foto}`} />
            <span className="flex flex-1 flex-col gap-1">
              {linha("w-3/4")}
              {linha("w-1/2")}
            </span>
          </span>
          {linha("w-full")}
          {linha("w-5/6")}
        </span>
      )}
      {modelo === "lateral" && (
        <span className="flex h-full gap-1.5">
          <span className={`w-2/5 shrink-0 rounded-md ${foto}`} />
          <span className="flex flex-1 flex-col gap-1.5 pt-1">
            {linha("w-full")}
            {linha("w-3/4")}
            {linha("w-full")}
            {linha("w-2/3")}
          </span>
        </span>
      )}
      {modelo === "capa" && (
        <span className="-m-2 flex h-[calc(100%+1rem)] flex-col gap-1.5">
          <span className={`flex h-3/5 items-end p-1.5 ${foto}`}>
            <span className="block h-1.5 w-1/2 rounded-full bg-white/90" />
          </span>
          <span className="flex flex-col gap-1 px-2">
            {linha("w-full")}
            {linha("w-2/3")}
          </span>
        </span>
      )}
      {modelo === "minimalista" && (
        <span className="flex h-full flex-col items-center gap-1.5">
          <span className={`size-4 shrink-0 rounded-full ${foto}`} />
          {linha("w-1/2")}
          {linha("w-2/3")}
          <span className="block h-2 w-2/5 rounded-full bg-primaria" />
        </span>
      )}
    </span>
  );
}

function Subtitulo({ children }: { children: React.ReactNode }) {
  return <h3 className="pt-2 text-sm font-extrabold tracking-wide text-tinta-suave uppercase">{children}</h3>;
}

export function FormularioPagina({ pagina, nomePadrao }: { pagina: PaginaSalva | null; nomePadrao: string }) {
  const [estado, acao, enviando] = useActionState(salvarPaginaProfessor, null);
  const [apelido, setApelido] = useState(pagina?.apelido ?? normalizarApelido(nomePadrao));
  const [cor, setCor] = useState(lerCorResumo(pagina?.cor));
  const [modelo, setModelo] = useState(lerModelo(pagina?.modelo));
  const anoAtual = new Date().getFullYear();
  const d = useDicionario();
  const t = d.sitePro;

  return (
    <form action={acao} className="space-y-4">
      <Subtitulo>{t.apresentacao}</Subtitulo>
      <div>
        <label htmlFor="apelido" className={rotulo}>
          {t.endereco}
        </label>
        <div className="flex items-center gap-1">
          <span className="shrink-0 text-sm text-tinta-suave">repasa.com.br/p/</span>
          <input
            id="apelido"
            name="apelido"
            value={apelido}
            onChange={(e) => setApelido(e.target.value.toLowerCase())}
            onBlur={() => setApelido(normalizarApelido(apelido))}
            required
            minLength={3}
            maxLength={40}
            className={campo}
          />
        </div>
      </div>
      <div>
        <label htmlFor="pagina-nome" className={rotulo}>
          {t.nome}
        </label>
        <input id="pagina-nome" name="nome" defaultValue={pagina?.nome ?? nomePadrao} required maxLength={80} className={campo} />
        <p className="mt-1 text-xs text-tinta-suave">
          {t.foto1}{" "}
          <Link href="/perfil" className="font-bold text-primaria hover:underline">
            {t.perfil}
          </Link>
          .
        </p>
      </div>
      <div>
        <label htmlFor="destaque" className={rotulo}>
          {t.destaque}
        </label>
        <input id="destaque" name="destaque" defaultValue={pagina?.destaque ?? ""} maxLength={120} placeholder={t.destaqueExemplo} className={campo} />
      </div>
      <div>
        <label htmlFor="bio" className={rotulo}>
          {t.sobre}
        </label>
        <textarea id="bio" name="bio" defaultValue={pagina?.bio ?? ""} maxLength={1500} rows={5} placeholder={t.sobreExemplo} className={campo} />
      </div>

      <Subtitulo>{t.suasAulas}</Subtitulo>
      <div>
        <label htmlFor="materias" className={rotulo}>
          {t.ensina}
        </label>
        <input id="materias" name="materias" defaultValue={pagina?.materias ?? ""} maxLength={200} placeholder={t.ensinaExemplo} className={campo} />
        <p className="mt-1 text-xs text-tinta-suave">{t.ensinaAjuda}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ensina_desde" className={rotulo}>
            {t.desde}
          </label>
          <input
            id="ensina_desde"
            name="ensina_desde"
            type="number"
            inputMode="numeric"
            min={1950}
            max={anoAtual}
            defaultValue={pagina?.ensina_desde ?? ""}
            placeholder={fmt(t.exemploAno, { ano: anoAtual - 5 })}
            className={campo}
          />
        </div>
        <div>
          <label htmlFor="modalidade" className={rotulo}>
            {t.modalidade}
          </label>
          <select id="modalidade" name="modalidade" defaultValue={pagina?.modalidade ?? ""} className={campo}>
            <option value="">{t.naoDizer}</option>
            {(Object.keys(MODALIDADES) as (keyof typeof MODALIDADES)[]).map((valor) => (
              <option key={valor} value={valor}>
                {t.modalidades[valor]}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="cidade" className={rotulo}>
          {t.cidade}
        </label>
        <input id="cidade" name="cidade" defaultValue={pagina?.cidade ?? ""} maxLength={80} placeholder={t.cidadeExemplo} className={campo} />
      </div>
      <div>
        <label htmlFor="formacao" className={rotulo}>
          {t.formacao}
        </label>
        <textarea
          id="formacao"
          name="formacao"
          defaultValue={pagina?.formacao ?? ""}
          maxLength={300}
          rows={3}
          placeholder={t.formacaoExemplo}
          className={campo}
        />
      </div>

      <Subtitulo>{t.redes}</Subtitulo>
      <p className="-mt-2 text-sm text-tinta-suave">{t.redesTexto}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {REDES.map((rede) => (
          <div key={rede}>
            <label htmlFor={`rede-${rede}`} className={`${rotulo} flex items-center gap-1.5`}>
              <IconeRede rede={rede} className="size-4" />
              {infoRedes[rede].nome}
            </label>
            <div className="flex items-center rounded-xl border-2 border-linha bg-suave transition-colors focus-within:border-primaria focus-within:bg-fundo">
              {prefixos[rede] && <span className="shrink-0 pl-3.5 text-sm text-tinta-suave">{prefixos[rede]}</span>}
              <input
                id={`rede-${rede}`}
                name={rede}
                defaultValue={valorInicial(rede, pagina?.[rede])}
                maxLength={200}
                inputMode={rede === "whatsapp" ? "tel" : undefined}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder={infoRedes[rede].exemplo}
                className={`w-full min-w-0 bg-transparent py-2.5 pr-3.5 outline-none ${prefixos[rede] ? "pl-1" : "pl-3.5"}`}
              />
            </div>
          </div>
        ))}
      </div>
      <div>
        <label htmlFor="mensagem_whatsapp" className={rotulo}>
          {t.mensagemWhatsapp}
        </label>
        <textarea
          id="mensagem_whatsapp"
          name="mensagem_whatsapp"
          defaultValue={pagina?.mensagem_whatsapp ?? ""}
          maxLength={MAX_MENSAGEM_WHATSAPP}
          rows={2}
          placeholder={t.mensagemWhatsappPadrao}
          className={campo}
        />
        <p className="mt-1 text-xs text-tinta-suave">{fmt(t.mensagemWhatsappAjuda, { padrao: t.mensagemWhatsappPadrao })}</p>
      </div>
      <div>
        <label htmlFor="contato" className={rotulo}>
          {t.contato}
        </label>
        <input id="contato" name="contato" defaultValue={pagina?.contato ?? ""} maxLength={200} placeholder={t.contatoExemplo} className={campo} />
      </div>

      <Subtitulo>{t.modelo}</Subtitulo>
      <p className="-mt-2 text-sm text-tinta-suave">{t.modeloTexto}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" role="radiogroup" aria-label={t.modelo}>
        {MODELOS.map((valor) => (
          <label key={valor} className="cursor-pointer">
            <input type="radio" name="modelo" value={valor} checked={modelo === valor} onChange={() => setModelo(valor)} className="peer sr-only" />
            <span className="block h-full rounded-2xl border-2 border-linha p-2 transition-colors peer-checked:border-primaria peer-checked:bg-primaria-suave peer-focus-visible:outline-2 peer-focus-visible:outline-primaria">
              <Miniatura modelo={valor} />
              <span className="mt-2 block text-sm font-bold">{t.modelos[valor].nome}</span>
              <span className="block text-xs text-tinta-suave">{t.modelos[valor].texto}</span>
            </span>
          </label>
        ))}
      </div>

      <Subtitulo>{t.cor}</Subtitulo>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t.cor}>
        {(Object.entries(coresResumo) as [keyof typeof coresResumo, (typeof coresResumo)[keyof typeof coresResumo]][]).map(([valor, { amostra }]) => (
          <label key={valor} className="cursor-pointer">
            <input type="radio" name="cor" value={valor} checked={cor === valor} onChange={() => setCor(lerCorResumo(valor))} className="peer sr-only" />
            <span className="flex items-center gap-2 rounded-full border-2 border-linha px-3 py-1.5 text-sm font-bold peer-checked:border-tinta peer-focus-visible:outline-2 peer-focus-visible:outline-primaria">
              <span className="size-4 rounded-full" style={{ background: amostra }} aria-hidden />
              {d.editorResumo.cores[valor]}
            </span>
          </label>
        ))}
      </div>

      <label className="flex items-center gap-2 pt-2 text-sm font-semibold">
        <input type="checkbox" name="publicada" defaultChecked={pagina?.publicada ?? false} className={caixaMarcar} />
        {t.noArCheck}
      </label>
      <div>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" name="na_busca" defaultChecked={pagina?.na_busca ?? false} className={caixaMarcar} />
          {t.naBusca}
        </label>
        <p className="mt-1 ml-7 text-xs text-tinta-suave">{t.naBuscaAjuda}</p>
      </div>
      <Mensagem estado={estado} />
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={enviando} className={botaoPrimario}>
          {enviando ? d.comum.salvando : t.salvar}
        </button>
        {pagina && (
          <Link href={`/p/${pagina.apelido}`} className="text-sm font-bold text-primaria hover:underline">
            {t.ver}
          </Link>
        )}
      </div>
    </form>
  );
}
