import { PainelLeitura } from "@/components/PreferenciasLeitura";
import { SeloFundador } from "@/components/Lancamento";
import { EscolherTema } from "@/components/Tema";
import { PainelIdioma } from "@/components/EscolherIdioma";
import { obterDicionario, obterIdioma } from "@/i18n/servidor";
import { LANG_HTML, fmt } from "@/i18n/config";
import type { Metadata } from "next";
import { sair } from "@/app/entrar/actions";
import { Cabecalho } from "@/components/Cabecalho";
import { EscolhaCookies } from "@/components/EscolhaCookies";
import { botaoSecundario } from "@/components/ui/estilos";
import { LIMITES_LIGADOS } from "@/lib/limites";
import { exigirLogin } from "@/lib/perfil";
import { podeVerPainel } from "@/lib/painel/acesso";
import { loginGoogleLigado } from "@/lib/supabase/config";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import Link from "next/link";
import { EMAIL_CONTATO } from "@/lib/contato";
import { ExcluirConta } from "./ExcluirConta";
import { FotoPerfil } from "./FotoPerfil";
import { AtivarMfa, BotaoDesligarMfa, FormularioNome, FormularioSenhaPerfil } from "./Formularios";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await obterDicionario()).perfilPagina.titulo} · Repasa` };
}

type Plano = {
  nome: string;
  max_turmas: number | null;
  max_alunos_por_turma: number | null;
  max_atividades_por_turma?: number | null;
  max_materias?: number | null;
};

const nomesProvedor: Record<string, string> = { email: "E-mail", google: "Google" };

function data(valor: string | null | undefined, locale: string) {
  if (!valor) return "—";
  return new Date(valor).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "America/Sao_Paulo" });
}

function dataHora(valor: string | null | undefined, locale: string) {
  if (!valor) return "—";
  return new Date(valor).toLocaleString(locale, { dateStyle: "long", timeStyle: "short", timeZone: "America/Sao_Paulo" });
}

export default async function PaginaPerfil() {
  const perfil = await exigirLogin();
  const supabase = await criarClienteServidor();
  const professor = perfil.papel === "professor";

  const [{ data: usuario }, { data: plano }, { data: fatores }, { count: turmas }, { count: materias }] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("plano").select("*").eq("id", perfil.plano_id).single<Plano>(),
    supabase.auth.mfa.listFactors(),
    professor
      ? supabase.from("turma").select("id", { count: "exact", head: true }).eq("professor_id", perfil.id)
      : supabase.from("turma_aluno").select("turma_id", { count: "exact", head: true }).eq("aluno_id", perfil.id),
    professor
      ? Promise.resolve({ count: null })
      : supabase.from("materia").select("id", { count: "exact", head: true }).eq("aluno_id", perfil.id),
  ]);
  const user = usuario.user;
  const provedores = [...new Set((user?.identities ?? []).map((i) => i.provider))];
  const fatorTotp = fatores?.totp[0];
  const [d, idioma] = await Promise.all([obterDicionario(), obterIdioma()]);
  const t = d.perfilPagina;
  const locale = LANG_HTML[idioma];

  return (
    <>
      <Cabecalho />
      <main className="mx-auto w-full max-w-2xl space-y-6 px-4 pt-10 pb-16">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{t.titulo}</h1>
          <p className="mt-1 text-tinta-suave">{t.subtitulo}</p>
          <div className="mt-3">
            <SeloFundador criadoEm={perfil.criado_em ?? user?.created_at} />
          </div>
        </div>

        <Secao titulo={t.seusDados}>
          <div className="mb-5">
            <FotoPerfil nome={perfil.nome} foto={perfil.foto ?? null} />
          </div>
          <FormularioNome nome={perfil.nome ?? ""} />
          <dl className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2">
            <Item rotulo={t.email} valor={perfil.email} />
            <Item rotulo={t.tipoConta} valor={professor ? t.professor : t.aluno} />
            <Item rotulo={t.desde} valor={data(perfil.criado_em ?? user?.created_at, locale)} />
            <Item rotulo={t.ultimoAcesso} valor={dataHora(user?.last_sign_in_at, locale)} />
          </dl>
        </Secao>

        <Secao titulo={t.cor}>
          <EscolherTema inicial={perfil.tema} />
        </Secao>

        <Secao titulo={d.idioma.rotulo}>
          <PainelIdioma />
        </Secao>

        <Secao titulo={t.leitura}>
          <PainelLeitura />
        </Secao>

        {process.env.NEXT_PUBLIC_GA_ID && (
          <Secao titulo={t.cookies}>
            <EscolhaCookies />
          </Secao>
        )}

        {LIMITES_LIGADOS && (
        <Secao titulo={t.plano}>
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            <Item rotulo={t.planoAtual} valor={plano?.nome ?? perfil.plano_id} />
            {professor ? (
              <>
                <Item rotulo={t.turmas} valor={fmt(t.nDeMax, { n: turmas ?? 0, max: plano?.max_turmas ?? "—" })} />
                <Item rotulo={t.alunosPorTurma} valor={fmt(t.ate, { n: plano?.max_alunos_por_turma ?? "—" })} />
                {plano?.max_atividades_por_turma != null && (
                  <Item rotulo={t.atividadesPorTurma} valor={fmt(t.ate, { n: plano.max_atividades_por_turma })} />
                )}
              </>
            ) : (
              <>
                <Item rotulo={t.minhasMaterias} valor={fmt(t.nDeMax, { n: materias ?? 0, max: plano?.max_materias ?? 3 })} />
                <Item rotulo={t.turmasEmQueEstou} valor={String(turmas ?? 0)} />
              </>
            )}
          </dl>
        </Secao>
        )}

        {user?.email_confirmed_at && podeVerPainel(user.email) && (
          <Secao titulo="Painel de controle">
            <p className="text-sm text-tinta-suave">
              Números da Repasa: usuários, turmas, cursos, matérias e atividades.{" "}
              <Link href="/painel" className="font-bold text-primaria hover:underline">
                Abrir o painel
              </Link>
            </p>
          </Secao>
        )}

        {professor && (
          <Secao titulo={t.site}>
            <p className="text-sm text-tinta-suave">
              {t.siteTexto}{" "}
              <Link href="/professor/site" className="font-bold text-primaria hover:underline">
                {t.editarSite}
              </Link>
            </p>
          </Secao>
        )}

        <Secao titulo={t.comoEntra}>
          <p className="text-sm text-tinta-suave">
            {t.contasLigadas} <strong className="text-tinta">{provedores.map((p) => (p === "email" ? t.email : (nomesProvedor[p] ?? p))).join(t.e) || t.email}</strong>.{" "}
            {fmt(t.sempreCodigo, { email: perfil.email })}
            {loginGoogleLigado && !provedores.includes("google") && t.usarGoogle}
          </p>
          <h3 className="mt-5 mb-1 font-bold">{t.senha}</h3>
          <p className="mb-3 text-sm text-tinta-suave">
            {t.senhaTexto}
          </p>
          <FormularioSenhaPerfil />
        </Secao>

        <Secao titulo={t.duasEtapas}>
          {fatorTotp?.status === "verified" ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm">
                <span className="mr-2 rounded-full bg-certo-fundo px-2.5 py-0.5 text-xs font-bold text-certo">{t.ligada}</span>
                {fmt(t.ligadaDesde, { data: data(fatorTotp.created_at, locale) })}
              </p>
              <BotaoDesligarMfa fatorId={fatorTotp.id} />
            </div>
          ) : (
            <>
              <p className="mb-4 text-sm text-tinta-suave">
                {t.duasEtapasTexto}
              </p>
              <AtivarMfa />
            </>
          )}
        </Secao>

        <Secao titulo={t.ajuda}>
          <p className="text-sm text-tinta-suave">
            {t.ajudaTexto}{" "}
            <Link href="/sugestoes" className="font-bold text-primaria hover:underline">{t.mandarOpiniao}</Link>{t.ouEscrever}
            <a href={`mailto:${EMAIL_CONTATO}`} className="font-bold text-primaria hover:underline">{EMAIL_CONTATO}</a>.
          </p>
        </Secao>

        <Secao titulo={t.excluirConta}>
          <ExcluirConta professor={professor} />
          <p className="mt-4 text-xs text-tinta-suave">
            {t.saibaDados}
            <Link href="/privacidade" className="font-bold text-primaria hover:underline">{t.privacidade}</Link>{t.eNos}
            <Link href="/termos" className="font-bold text-primaria hover:underline">{t.termos}</Link>.
          </p>
        </Secao>

        <form action={sair}>
          <button className={botaoSecundario}>{t.sair}</button>
        </form>
      </main>
    </>
  );
}

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-linha bg-fundo p-5 sm:p-6">
      <h2 className="mb-4 text-xl font-extrabold tracking-tight">{titulo}</h2>
      {children}
    </section>
  );
}

function Item({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div>
      <dt className="text-xs font-bold tracking-wide text-tinta-suave uppercase">{rotulo}</dt>
      <dd className="mt-0.5 break-words">{valor}</dd>
    </div>
  );
}
