import { obterDicionario } from "@/i18n/servidor";
import type { Metadata } from "next";
import Link from "next/link";
import { Cabecalho } from "@/components/Cabecalho";
import { exigirPapel } from "@/lib/perfil";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import { FormularioPagina, type PaginaSalva } from "./FormularioPagina";

export async function generateMetadata(): Promise<Metadata> {
  const d = await obterDicionario();
  return { title: `${d.sitePro.titulo} · Repasa` };
}

/** Onde o professor monta a página pública dele (repasa.com.br/p/apelido). Fica fora do Perfil. */
export default async function SiteDoProfessor() {
  const perfil = await exigirPapel("professor");
  const t = (await obterDicionario()).sitePro;
  const supabase = await criarClienteServidor();
  // "*" para não quebrar se as colunas da 0038 ainda não existirem.
  const { data: pagina } = await supabase.from("pagina_professor").select("*").eq("professor_id", perfil.id).maybeSingle<PaginaSalva>();

  return (
    <>
      <Cabecalho />
      <main className="mx-auto w-full max-w-2xl px-4 pt-10 pb-16">
        <h1 className="text-3xl font-extrabold tracking-tight">{t.titulo}</h1>
        <p className="mt-1 text-tinta-suave">
          {t.texto}
          {pagina?.publicada && (
            <>
              {" "}
              {t.noAr}{" "}
              <Link href={`/p/${pagina.apelido}`} className="font-bold text-primaria hover:underline">
                repasa.com.br/p/{pagina.apelido}
              </Link>
              .
            </>
          )}
        </p>
        <section className="mt-6 rounded-3xl border border-linha bg-fundo p-5 sm:p-6">
          <FormularioPagina pagina={pagina} nomePadrao={perfil.nome ?? ""} />
        </section>
      </main>
    </>
  );
}
