import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { botaoPrimario } from "@/components/ui/estilos";
import type { Dicionario } from "@/i18n/dicionarios/pt";

type Textos = Dicionario["landing"]["funcionalidades"];

/** Atraso de cada cartão, para eles aparecerem um depois do outro. */
const atraso = (i: number, passo = 70): CSSProperties => ({ "--atraso": `${i * passo}ms` }) as CSSProperties;

const botaoContorno =
  "rounded-full border-2 border-linha px-6 py-2 font-bold text-tinta transition-colors hover:border-tinta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaria";

/** Ícones de quem estuda, na mesma ordem de d.landing.funcionalidades.estudar.itens. */
const iconesEstudar: ReactNode[] = [
  // Matérias e cursos
  <path key="a" d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2.5h7.5A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" />,
  // Resumos
  <>
    <path d="M12 20h9" />
    <path d="M16.4 3.6a2.1 2.1 0 0 1 3 3L7.5 18.5 3.5 19.5l1-4z" />
  </>,
  // Mapa mental
  <>
    <circle cx="12" cy="12" r="3" />
    <circle cx="4.5" cy="5" r="2" />
    <circle cx="19.5" cy="5" r="2" />
    <circle cx="4.5" cy="19" r="2" />
    <circle cx="19.5" cy="19" r="2" />
    <path d="M6 6.4 9.8 10M18 6.4 14.2 10M6 17.6l3.8-3.6M18 17.6l-3.8-3.6" />
  </>,
  // Ouvir
  <>
    <path d="M11 5 6 9H3v6h3l5 4z" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
  </>,
  // Jogos
  <>
    <rect x="3" y="7" width="18" height="11" rx="4" />
    <path d="M7.5 12.5h4M9.5 10.5v4" />
    <circle cx="15.5" cy="11.5" r=".6" fill="currentColor" />
    <circle cx="17" cy="13.8" r=".6" fill="currentColor" />
  </>,
  // Exercícios
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="m8 12.5 2.8 2.8L16.5 9.5" />
  </>,
  // Repasar erros
  <>
    <path d="M20 11a8 8 0 0 0-14.3-4.9L4 8" />
    <path d="M4 3.5V8h4.5" />
    <path d="M4 13a8 8 0 0 0 14.3 4.9L20 16" />
    <path d="M20 20.5V16h-4.5" />
  </>,
  // Modo foco (brotinho)
  <>
    <path d="M12 21v-9" />
    <path d="M12 12C12 8 9.5 5.5 5 5.5c0 4.5 2.5 6.5 7 6.5Z" />
    <path d="M12 14c0-4 2.5-6.5 7-6.5 0 4.5-2.5 6.5-7 6.5Z" />
    <path d="M8 21h8" />
  </>,
  // Agenda
  <>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
    <path d="M8 3v4M16 3v4M3.5 10h17" />
    <path d="m9 15 2 2 4-4" />
  </>,
  // Google Agenda / celular
  <>
    <rect x="6" y="2.5" width="12" height="19" rx="3" />
    <path d="M9 9h6M9 12.5h6M9 16h3" />
  </>,
  // Falar com o professor
  <>
    <path d="M20 14.5a2.5 2.5 0 0 1-2.5 2.5H9l-4.5 3.5V6.5A2.5 2.5 0 0 1 7 4h10.5A2.5 2.5 0 0 1 20 6.5z" />
    <path d="M10 9.2a2 2 0 1 1 2.7 1.9c-.5.2-.7.6-.7 1.1M12 14.2v.1" />
  </>,
  // Biblioteca e cores
  <>
    <path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-1.2-1-1.6-1-2.6 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5C21 6.5 17 3 12 3Z" />
    <circle cx="7.5" cy="11" r="1" fill="currentColor" />
    <circle cx="10.5" cy="7" r="1" fill="currentColor" />
    <circle cx="15.5" cy="7.5" r="1" fill="currentColor" />
  </>,
];

/** Ícones de quem ensina, na mesma ordem de d.landing.funcionalidades.ensinar.itens. */
const iconesEnsinar: ReactNode[] = [
  // Turmas
  <>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3 19.5c.6-3.3 3-5 6-5s5.4 1.7 6 5" />
    <path d="M16 5a3 3 0 0 1 0 6M18 14.5c1.6.6 2.6 2.2 3 5" />
  </>,
  // QR code
  <>
    <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1" />
    <rect x="14" y="3.5" width="6.5" height="6.5" rx="1" />
    <rect x="3.5" y="14" width="6.5" height="6.5" rx="1" />
    <path d="M14 14h2.5v2.5H14zM18 18h2.5v2.5H18zM14 18.5v2M20.5 14v2" />
  </>,
  // Editor de atividades
  <>
    <rect x="4" y="3.5" width="16" height="17" rx="2.5" />
    <path d="M8 8h8M8 12h8M8 16h4.5" />
  </>,
  // Explicação do erro
  <>
    <path d="M9 18h6M10 21h4" />
    <path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3Z" />
  </>,
  // Respostas e dúvidas
  <>
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v13a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18.5z" />
    <path d="m8 9 1.5 1.5L12 8M8 15l1.5 1.5L12 14M14.5 9.5H16M14.5 15.5H16" />
  </>,
  // Acompanhamento
  <>
    <path d="M4 20V4" />
    <path d="M4 20h16" />
    <path d="M8 16v-4M12 16V8M16 16v-6" />
  </>,
  // Aula ao vivo
  <>
    <rect x="3" y="5" width="18" height="12" rx="2.5" />
    <path d="M8 21h8M12 17v4" />
    <circle cx="12" cy="11" r="2" />
  </>,
  // Aulas, horários e resumos
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </>,
  // Site do professor
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z" />
  </>,
];

/** Ícones de "para todo mundo". */
const iconesTodos: ReactNode[] = [
  // Idiomas
  <>
    <path d="M4 5h8M8 3v2M5.5 5c.8 3.2 3 5.8 6 7.2M10.5 5c-.8 3.5-3.3 6.4-6.5 8" />
    <path d="m12 21 4-9 4 9M13.4 18h5.2" />
  </>,
  // Celular
  <>
    <rect x="6" y="2.5" width="12" height="19" rx="3" />
    <path d="M10.5 18.5h3" />
  </>,
  // Segurança
  <>
    <path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6z" />
    <path d="m9 12 2.2 2.2L15.5 10" />
  </>,
  // Sugestões
  <path key="s" d="M12 20s-7.5-4.5-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.5-7.5 10-7.5 10Z" />,
];

/** Telas do professor (capturas reais, com dados de exemplo), na ordem de ensinar.telas. */
const telasProfessor = ["acompanhamento", "aula-ao-vivo", "editor-atividade", "site-professor"];

const ancoras = ["estudar", "ensinar", "para-todos"];

function Icone({ children, className = "size-5" }: { children: ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function Cartao({ icone, titulo, texto, i }: { icone: ReactNode; titulo: string; texto: string; i: number }) {
  return (
    <div data-surgir style={atraso(i % 3)} className="cartao-recurso group rounded-2xl border border-linha bg-fundo p-5">
      <div className="flex items-center gap-3">
        <span className="icone-recurso flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-primaria-suave text-primaria">
          <Icone>{icone}</Icone>
        </span>
        <h4 className="font-extrabold leading-snug">{titulo}</h4>
      </div>
      <p className="mt-3 text-sm text-tinta-suave">{texto}</p>
    </div>
  );
}

/**
 * Vitrine de tudo o que a Repasa faz, separada por quem estuda, quem ensina e o que vale para todos.
 * Fica sempre no verde da Repasa (a landing inteira usa data-cores-repasa).
 */
export function Funcionalidades({ d, logado }: { d: Textos; logado: boolean }) {
  return (
    <section id="funcionalidades" className="scroll-mt-20 border-y border-linha bg-suave">
      <div className="mx-auto w-full max-w-5xl px-4 py-16">
        <h2 data-surgir className="text-3xl font-extrabold tracking-tight">
          {d.titulo}
        </h2>
        <p data-surgir className="mt-3 max-w-prose text-tinta-suave" style={atraso(1)}>
          {d.texto}
        </p>
        <nav data-surgir style={atraso(2)} className="mt-6 flex flex-wrap gap-2" aria-label={d.titulo}>
          {d.atalhos.map((a, i) => (
            <a
              key={a}
              href={`#${ancoras[i]}`}
              className="rounded-full border border-linha bg-fundo px-4 py-1.5 text-sm font-bold text-tinta transition-colors hover:border-primaria hover:text-primaria"
            >
              {a}
            </a>
          ))}
        </nav>

        {/* Quem estuda */}
        <div id="estudar" className="mt-12 scroll-mt-20">
          <h3 data-surgir className="text-2xl font-extrabold tracking-tight">
            {d.estudar.titulo}
          </h3>
          <p data-surgir style={atraso(1)} className="mt-2 max-w-prose text-tinta-suave">
            {d.estudar.texto}
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {d.estudar.itens.map((it, i) => (
              <Cartao key={it.titulo} icone={iconesEstudar[i]} titulo={it.titulo} texto={it.texto} i={i} />
            ))}
          </div>
          {!logado && (
            <Link href="/cadastro?papel=aluno" className={`${botaoPrimario} botao-pula mt-6 inline-block`}>
              {d.estudar.botao}
            </Link>
          )}
        </div>

        {/* Quem ensina */}
        <div id="ensinar" className="mt-16 scroll-mt-20">
          <h3 data-surgir className="text-2xl font-extrabold tracking-tight">
            {d.ensinar.titulo}
          </h3>
          <p data-surgir style={atraso(1)} className="mt-2 max-w-prose text-tinta-suave">
            {d.ensinar.texto}
          </p>

          {/* Telas reais do professor, num trilho que rola de lado no celular. */}
          <figure data-surgir style={atraso(2)} className="mt-6">
            <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0">
              {telasProfessor.map((arquivo, i) => (
                <div key={arquivo} className="w-44 shrink-0 snap-start md:w-auto">
                  <div className="overflow-hidden rounded-[1.4rem] border-[5px] border-tinta bg-fundo shadow-[0_18px_34px_-22px_rgb(16_35_58/0.55)]">
                    <Image
                      src={`/landing/${arquivo}.webp`}
                      alt={d.ensinar.telas[i]}
                      width={540}
                      height={1080}
                      sizes="(min-width: 768px) 230px, 176px"
                      className="block h-auto w-full"
                    />
                  </div>
                  <p className="mt-2 text-center text-sm font-bold">{d.ensinar.telas[i]}</p>
                </div>
              ))}
            </div>
            <figcaption className="mt-2 text-xs text-tinta-suave">{d.ensinar.telasTitulo}</figcaption>
          </figure>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {d.ensinar.itens.map((it, i) => (
              <Cartao key={it.titulo} icone={iconesEnsinar[i]} titulo={it.titulo} texto={it.texto} i={i} />
            ))}
          </div>
          {!logado && (
            <Link href="/cadastro" className={`${botaoContorno} mt-6 inline-block bg-fundo`}>
              {d.ensinar.botao}
            </Link>
          )}
        </div>

        {/* Para todo mundo */}
        <div id="para-todos" className="mt-16 scroll-mt-20">
          <h3 data-surgir className="text-2xl font-extrabold tracking-tight">
            {d.todos.titulo}
          </h3>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {d.todos.itens.map((it, i) => (
              <div key={it.titulo} data-surgir style={atraso(i, 90)}>
                <div className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-fundo text-primaria">
                    <Icone className="size-[18px]">{iconesTodos[i]}</Icone>
                  </span>
                  <h4 className="font-extrabold leading-snug">{it.titulo}</h4>
                </div>
                <p className="mt-2 text-sm text-tinta-suave">{it.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
