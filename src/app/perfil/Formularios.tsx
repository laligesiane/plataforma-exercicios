"use client";

import { useActionState } from "react";
import { useDicionario } from "@/i18n/cliente";
import { Mensagem } from "@/components/ui/Mensagem";
import { botaoPrimario, botaoSecundario, campo, rotulo } from "@/components/ui/estilos";
import { desligarMfa, passoMfa, salvarNome, salvarSenha, type EstadoMfa } from "./actions";

export function FormularioNome({ nome }: { nome: string }) {
  const [estado, acao, enviando] = useActionState(salvarNome, null);
  const t = useDicionario().perfilPagina;
  return (
    <form action={acao} className="space-y-3">
      <label htmlFor="nome" className={rotulo}>
        {t.nome}
      </label>
      <div className="flex gap-2">
        <input id="nome" name="nome" defaultValue={nome} required maxLength={80} autoComplete="name" className={campo} />
        <button type="submit" disabled={enviando} className={`${botaoSecundario} shrink-0`}>
          {enviando ? t.salvando : t.salvar}
        </button>
      </div>
      <Mensagem estado={estado} />
    </form>
  );
}

export function FormularioSenhaPerfil() {
  const [estado, acao, enviando] = useActionState(salvarSenha, null);
  const t = useDicionario().perfilPagina;
  return (
    <form action={acao} className="space-y-3">
      <div>
        <label htmlFor="senha" className={rotulo}>
          {t.novaSenha}
        </label>
        <input id="senha" name="senha" type="password" minLength={8} required autoComplete="new-password" className={campo} />
      </div>
      <div>
        <label htmlFor="confirmacao" className={rotulo}>
          {t.repitaSenha}
        </label>
        <input id="confirmacao" name="confirmacao" type="password" minLength={8} required autoComplete="new-password" className={campo} />
      </div>
      <Mensagem estado={estado} />
      <button type="submit" disabled={enviando} className={botaoSecundario}>
        {enviando ? t.salvando : t.salvarSenha}
      </button>
    </form>
  );
}

export function AtivarMfa() {
  const [estado, acao, enviando] = useActionState<EstadoMfa, FormData>(passoMfa, { etapa: "inicio" });
  const t = useDicionario().perfilPagina;

  if (estado.etapa === "ligado") {
    return <Mensagem estado={{ sucesso: t.mfaPronto }} />;
  }

  if (estado.etapa === "inicio") {
    return (
      <form action={acao} className="space-y-3">
        <input type="hidden" name="passo" value="iniciar" />
        <Mensagem estado={estado.erro ? { erro: estado.erro } : null} />
        <button type="submit" disabled={enviando} className={botaoPrimario}>
          {enviando ? t.preparando : t.ativarMfa}
        </button>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <ol className="list-decimal space-y-1 pl-5 text-sm text-tinta-suave">
        <li>{t.mfaPasso1}</li>
        <li>{t.mfaPasso2}</li>
        <li>{t.mfaPasso3}</li>
      </ol>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={estado.qr} alt={t.qrAlt} className="size-44 rounded-xl border border-linha bg-white p-2" />
      <p className="text-sm text-tinta-suave">
        {t.semQr}{" "}
        <code className="rounded bg-suave px-1.5 py-0.5 font-mono text-xs break-all text-tinta">{estado.chave}</code>
      </p>
      <form action={acao} className="space-y-3">
        <input type="hidden" name="passo" value="confirmar" />
        <label htmlFor="codigo-mfa" className={rotulo}>
          {t.codigoApp}
        </label>
        <div className="flex gap-2">
          <input
            id="codigo-mfa"
            name="codigo"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={7}
            required
            placeholder="123456"
            className={`${campo} max-w-40 text-center text-xl font-bold tracking-[0.3em]`}
          />
          <button type="submit" disabled={enviando} className={botaoPrimario}>
            {enviando ? t.conferindo : t.confirmar}
          </button>
        </div>
        <Mensagem estado={estado.erro ? { erro: estado.erro } : null} />
      </form>
    </div>
  );
}

export function BotaoDesligarMfa({ fatorId }: { fatorId: string }) {
  const t = useDicionario().perfilPagina;
  return (
    <form
      action={desligarMfa}
      onSubmit={(e) => {
        if (!confirm(t.desligarPergunta)) e.preventDefault();
      }}
    >
      <input type="hidden" name="fator" value={fatorId} />
      <button type="submit" className={botaoSecundario}>
        {t.desligar}
      </button>
    </form>
  );
}
