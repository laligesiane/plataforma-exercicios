import type { Metadata } from "next";
import { Lista, PaginaTexto, Secao } from "@/components/legal/PaginaTexto";
import { TextoRico } from "@/components/ui/TextoRico";
import { obterDicionario } from "@/i18n/servidor";
import { EMAIL_CONTATO } from "@/lib/contato";

export async function generateMetadata(): Promise<Metadata> {
  const d = (await obterDicionario()).legal;
  return { title: `${d.sugestoesMetaTitulo} · Repasa`, description: d.sugestoesDescricao, alternates: { canonical: "/sugestoes" } };
}

function link(assunto: string, corpo: string) {
  return `mailto:${EMAIL_CONTATO}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
}

export default async function Sugestoes() {
  const d = (await obterDicionario()).legal;
  const [antes, depois] = d.mandeEmail.split("{email}");
  return (
    <PaginaTexto titulo={d.sugestoesTitulo} subtitulo={d.sugestoesSubtitulo}>
      <p>
        <TextoRico texto={d.sugestoesIntro} classeNegrito="text-tinta" />
      </p>

      <div className="grid gap-3 sm:grid-cols-3">
        {d.tipos.map((t) => (
          <a
            key={t.assunto}
            href={link(t.assunto, d.corpoEmail)}
            className="rounded-2xl border border-linha bg-fundo p-4 transition-colors hover:border-primaria"
          >
            <span className="block font-extrabold text-primaria">{t.rotulo}</span>
            <span className="mt-1 block text-sm">{t.texto}</span>
          </a>
        ))}
      </div>

      <Secao titulo={d.escreverDireto}>
        <p>
          {antes}
          <a href={`mailto:${EMAIL_CONTATO}`} className="font-bold text-primaria hover:underline">{EMAIL_CONTATO}</a>
          {depois}
        </p>
        <Lista>
          <li>{d.dicaErro}</li>
          <li>{d.dicaDados}</li>
        </Lista>
      </Secao>
    </PaginaTexto>
  );
}
