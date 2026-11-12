"use client";

import { fmt } from "@/i18n/config";
import { useDicionario } from "@/i18n/cliente";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { campo, rotulo } from "@/components/ui/estilos";
import { lerCorResumo } from "@/lib/resumos";

export type ProfessorNaBusca = {
  apelido: string;
  nome: string;
  destaque: string;
  materias: string;
  modalidade: string;
  cidade: string;
  cor: string;
  foto: string | null;
};

type Tipo = "" | "online" | "presencial";

/** Sem acento e em minúsculas, para "matematica" achar "Matemática". */
const simples = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

const traco = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function ListaProfessores({ professores }: { professores: ProfessorNaBusca[] }) {
  const d = useDicionario();
  const t = d.buscaProfessores;
  const [busca, setBusca] = useState("");
  const [tipo, setTipo] = useState<Tipo>("");

  const achados = useMemo(() => {
    const termos = simples(busca).split(/\s+/).filter(Boolean);
    return professores.filter((p) => {
      if (tipo && p.modalidade !== tipo && p.modalidade !== "ambos") return false;
      const texto = simples(`${p.nome} ${p.materias} ${p.cidade} ${p.destaque}`);
      return termos.every((termo) => texto.includes(termo));
    });
  }, [professores, busca, tipo]);

  if (professores.length === 0) {
    return <p className="rounded-2xl border border-dashed border-linha p-5 text-sm text-tinta-suave">{t.vazio}</p>;
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
        <div>
          <label htmlFor="busca-professor" className={rotulo}>
            {t.buscar}
          </label>
          <div className="relative">
            <svg viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-tinta-suave" aria-hidden {...traco}>
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              id="busca-professor"
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder={t.buscarExemplo}
              className={`${campo} pl-11`}
            />
          </div>
        </div>
        <div>
          <label htmlFor="tipo-aula" className={rotulo}>
            {t.tipo}
          </label>
          <select id="tipo-aula" value={tipo} onChange={(e) => setTipo(e.target.value as Tipo)} className={campo}>
            <option value="">{t.todos}</option>
            <option value="online">{t.online}</option>
            <option value="presencial">{t.presencial}</option>
          </select>
        </div>
      </div>

      <p className="text-sm font-bold text-tinta-suave" aria-live="polite">
        {achados.length === 1 ? t.um : fmt(t.n, { n: achados.length })}
      </p>

      {achados.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-linha p-5 text-sm text-tinta-suave">
          {t.nada}{" "}
          <button
            type="button"
            onClick={() => {
              setBusca("");
              setTipo("");
            }}
            className="font-bold text-primaria hover:underline"
          >
            {t.limpar}
          </button>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {achados.map((p) => {
            const materias = p.materias
              .split(/[,;\n]/)
              .map((m) => m.trim())
              .filter(Boolean);
            const detalhes = [p.modalidade && d.sitePro.modalidades[p.modalidade as keyof typeof d.sitePro.modalidades], p.cidade].filter(Boolean);
            return (
              <li key={p.apelido} data-cor={lerCorResumo(p.cor)}>
                <Link href={`/p/${p.apelido}`} className="flex h-full gap-4 rounded-3xl border border-linha p-4 transition-colors hover:border-primaria">
                  <Avatar nome={p.nome} foto={p.foto} className="size-16 text-2xl" />
                  <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <span className="text-lg leading-tight font-extrabold">{p.nome}</span>
                    {p.destaque && <span className="line-clamp-2 text-sm text-tinta-suave">{p.destaque}</span>}
                    {materias.length > 0 && (
                      <span className="flex flex-wrap gap-1.5">
                        {materias.slice(0, 3).map((m) => (
                          <span key={m} className="rounded-full bg-primaria-suave px-2.5 py-0.5 text-xs font-bold text-primaria">
                            {m}
                          </span>
                        ))}
                        {materias.length > 3 && <span className="px-1 py-0.5 text-xs font-bold text-tinta-suave">+{materias.length - 3}</span>}
                      </span>
                    )}
                    {detalhes.length > 0 && <span className="text-xs text-tinta-suave">{detalhes.join(" · ")}</span>}
                    <span className="mt-auto pt-1 text-sm font-bold text-primaria">{t.verPagina}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
