import { obterDicionario } from "@/i18n/servidor";
import { urlDaFoto } from "@/lib/foto";
import { exigirPapel } from "@/lib/perfil";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import { LayoutConta } from "../LayoutConta";
import { ListaProfessores, type ProfessorNaBusca } from "./ListaProfessores";

export async function generateMetadata() {
  const d = await obterDicionario();
  return { title: `${d.buscaProfessores.titulo} · Repasa` };
}

type Linha = Omit<ProfessorNaBusca, "foto"> & { foto: string | null };

/** Busca de professores: só os que deixaram a página no ar e marcaram "aparecer na busca" (SQL 0046). */
export default async function BuscaDeProfessores() {
  await exigirPapel("aluno");
  const t = (await obterDicionario()).buscaProfessores;
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase.rpc("professores_na_busca");

  const professores: ProfessorNaBusca[] = ((data as Linha[] | null) ?? []).map((p) => ({ ...p, foto: urlDaFoto(p.foto) }));

  return (
    <LayoutConta titulo={t.titulo} descricao={t.descricao}>
      <div className="mt-6">
        {error ? (
          <p className="rounded-2xl border border-dashed border-linha p-5 text-sm text-tinta-suave">{t.falta}</p>
        ) : (
          <ListaProfessores professores={professores} />
        )}
      </div>
    </LayoutConta>
  );
}
