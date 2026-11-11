import Link from "next/link";
import { obterDicionario } from "@/i18n/servidor";

/** Troca entre a Biblioteca de atividades e a de resumos. */
export async function AbasBiblioteca({ atual }: { atual: "atividades" | "resumos" }) {
  const t = (await obterDicionario()).biblioteca;
  const abas = [
    { chave: "atividades", rotulo: t.abaAtividades, href: "/biblioteca" },
    { chave: "resumos", rotulo: t.abaResumos, href: "/biblioteca/resumos" },
  ] as const;
  return (
    <nav aria-label={t.abas} className="mb-6 flex gap-1 rounded-full bg-suave p-1 text-sm font-bold sm:w-fit">
      {abas.map((a) => (
        <Link
          key={a.chave}
          href={a.href}
          aria-current={atual === a.chave ? "page" : undefined}
          className={`flex-1 rounded-full px-4 py-1.5 text-center sm:flex-none ${atual === a.chave ? "bg-fundo text-primaria shadow-sm" : "text-tinta-suave hover:text-primaria"}`}
        >
          {a.rotulo}
        </Link>
      ))}
    </nav>
  );
}
