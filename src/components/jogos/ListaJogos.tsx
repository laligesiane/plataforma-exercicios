import Link from "next/link";
import { Icone } from "@/components/jogos/Icones";
import { fmt } from "@/i18n/config";
import { obterDicionario } from "@/i18n/servidor";
import type { Cartao } from "@/lib/documento/cartoes";
import { cartoesUteis, jogos } from "@/lib/documento/jogos";

/**
 * Os jogos de um resumo: os que dá para jogar viram link (base + "/" + modo); os outros dizem o que falta.
 * Serve ao resumo do aluno e ao resumo que alguém compartilhou por link.
 */
export async function ListaJogos({ cartoes, base }: { cartoes: Cartao[]; base: string }) {
  const t = (await obterDicionario()).jogos;
  if (cartoes.length === 0) {
    return <p className="rounded-2xl border border-dashed border-linha p-6 text-center text-sm text-tinta-suave">{t.semCartoes}</p>;
  }
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {jogos.map((j) => {
        const pode = cartoesUteis(j.modo, cartoes) >= j.minimo;
        return (
          <li key={j.modo}>
            {pode ? (
              <Link
                href={`${base}/${j.modo}`}
                className="flex h-full items-start gap-3 rounded-2xl border-2 border-linha bg-fundo p-4 transition-colors hover:border-primaria hover:bg-primaria-suave"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primaria-suave text-primaria">
                  <Icone nome={j.modo} className="size-6" />
                </span>
                <span>
                  <span className="block font-extrabold">{t.lista[j.modo].nome}</span>
                  <span className="mt-0.5 block text-sm text-tinta-suave">{t.lista[j.modo].descricao}</span>
                </span>
              </Link>
            ) : (
              <div className="flex h-full items-start gap-3 rounded-2xl border-2 border-dashed border-linha p-4 opacity-70">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-suave text-tinta-suave">
                  <Icone nome={j.modo} className="size-6" />
                </span>
                <span>
                  <span className="block font-extrabold">{t.lista[j.modo].nome}</span>
                  <span className="mt-0.5 block text-sm text-tinta-suave">
                    {j.modo === "complete" ? t.precisaComplete : fmt(t.precisaTermos, { n: j.minimo })}
                  </span>
                </span>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
