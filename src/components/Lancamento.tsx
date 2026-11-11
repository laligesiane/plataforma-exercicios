import { obterDicionario } from "@/i18n/servidor";
import { ehMembroFundador, emLancamento } from "@/lib/lancamento";

/** Estrela usada na faixa do lançamento e no selo de membro fundador. */
function IconeEstrela({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={`shrink-0 ${className}`}>
      <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8L12 2.5z" />
    </svg>
  );
}

/** Faixa "Grátis durante o lançamento" (home e cadastro). Some sozinha quando o lançamento acaba. */
export async function FaixaLancamento({ className = "" }: { className?: string }) {
  if (!emLancamento()) return null;
  const d = (await obterDicionario()).lancamento;
  return (
    <div className={`flex items-start gap-2.5 rounded-xl bg-primaria-suave px-3.5 py-2.5 text-sm text-tinta ${className}`}>
      <IconeEstrela className="mt-0.5 size-4 text-primaria" />
      <p>
        <strong className="font-bold text-primaria">{d.faixa}</strong> {d.faixaFundador}
      </p>
    </div>
  );
}

/** Selo "Membro fundador" para quem criou a conta durante o lançamento. */
export async function SeloFundador({ criadoEm }: { criadoEm: string | null | undefined }) {
  if (!ehMembroFundador(criadoEm)) return null;
  const d = (await obterDicionario()).lancamento;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full bg-primaria-suave px-3 py-1 text-xs font-bold text-primaria"
      title={d.seloDica}
    >
      <IconeEstrela className="size-3.5" />
      {d.selo}
    </span>
  );
}
