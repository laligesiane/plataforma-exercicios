import Link from "next/link";

export type Aba = { valor: string; rotulo: string; href: string; contador?: number };

/** Abas que mudam a URL (?aba=...), para dar para voltar e compartilhar. No celular rolam de lado. */
export function Abas({ abas, atual, rotulo }: { abas: Aba[]; atual: string; rotulo: string }) {
  return (
    <nav aria-label={rotulo} className="-mx-4 mt-6 overflow-x-auto border-b border-linha px-4 sm:mx-0 sm:px-0">
      <ul className="flex gap-1">
        {abas.map((a) => {
          const ativa = a.valor === atual;
          return (
            <li key={a.valor} className="shrink-0">
              <Link
                href={a.href}
                scroll={false}
                aria-current={ativa ? "page" : undefined}
                className={`-mb-px inline-flex items-center gap-1.5 border-b-2 px-2.5 py-2.5 sm:px-3 text-sm font-bold transition-colors ${
                  ativa ? "border-primaria text-primaria" : "border-transparent text-tinta-suave hover:text-tinta"
                }`}
              >
                {a.rotulo}
                {a.contador != null && (
                  <span className={`hidden rounded-full px-2 py-0.5 text-xs tabular-nums sm:inline ${ativa ? "bg-primaria-suave" : "bg-suave"}`}>{a.contador}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
