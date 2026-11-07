"use client";

import { LANG_HTML } from "@/i18n/config";
import { useDicionario, useIdioma } from "@/i18n/cliente";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/** Recarrega os dados da página a cada poucos segundos, enquanto a aba estiver aberta e visível. */
export function AtualizarSozinho({ segundos = 5 }: { segundos?: number }) {
  const router = useRouter();
  const [pausado, setPausado] = useState(false);
  const [hora, setHora] = useState("");
  const t = useDicionario().professor;
  const locale = LANG_HTML[useIdioma()];

  useEffect(() => {
    if (pausado) return;
    const marcar = () => setHora(new Date().toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    marcar();
    const id = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      router.refresh();
      marcar();
    }, segundos * 1000);
    return () => clearInterval(id);
  }, [pausado, router, segundos, locale]);

  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="flex items-center gap-2 text-tinta-suave" aria-live="off">
        <span aria-hidden className={`size-2.5 rounded-full ${pausado ? "bg-linha" : "animate-pulse bg-primaria"}`} />
        {pausado ? t.pausado : `${t.aoVivoHora}${hora ? ` · ${hora}` : ""}`}
      </span>
      <button type="button" onClick={() => setPausado((p) => !p)} className="font-bold text-primaria hover:underline">
        {pausado ? t.continuar : t.pausar}
      </button>
    </div>
  );
}
