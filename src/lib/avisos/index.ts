import { criarClienteServidor } from "@/lib/supabase/servidor";
import { contarAtividadesNovas, contarSemCorrecao, type Avisos } from "./contar";

export type { Avisos };

/**
 * Avisos do menu, calculados no servidor a cada página. Sem tabela nova: aluno vê quantas atividades
 * novas tem; professora vê produções para corrigir e dúvidas sem resposta (em Atividades) e pedidos de aula (em Turmas).
 */
export async function avisosDoMenu(perfil: { id: string; papel: "aluno" | "professor" }): Promise<Avisos> {
  const supabase = await criarClienteServidor();
  try {
    if (perfil.papel === "aluno") {
      const [{ data: atribuicoes }, { data: respostas }, { data: envios }] = await Promise.all([
        supabase.from("atividade_turma").select("atividade(id, publicada)"),
        supabase.from("resposta").select("atividade_id").eq("aluno_id", perfil.id),
        supabase.from("envio").select("atividade_id").eq("aluno_id", perfil.id),
      ]);
      const atribuidas = (atribuicoes ?? []).flatMap((a) => (a.atividade ? [a.atividade as unknown as { id: string; publicada: boolean }] : []));
      return {
        atividades: contarAtividadesNovas(
          atribuidas,
          new Set((respostas ?? []).map((r) => r.atividade_id as string)),
          new Set((envios ?? []).map((e) => e.atividade_id as string)),
        ),
      };
    }
    const [{ data: producoes }, { count: duvidas }, { count: pedidos }] = await Promise.all([
      supabase.from("producao").select("id, correcao(producao_id), atividade!inner(professor_id)").eq("atividade.professor_id", perfil.id),
      supabase
        .from("duvida")
        .select("id, atividade!inner(professor_id)", { count: "exact", head: true })
        .eq("atividade.professor_id", perfil.id)
        .is("resposta", null),
      supabase.from("pedido_aula").select("id", { count: "exact", head: true }).eq("status", "pendente"),
    ]);
    return { atividades: contarSemCorrecao(producoes ?? []) + (duvidas ?? 0), turmas: pedidos ?? 0 };
  } catch {
    // Aviso é extra: se a consulta falhar, o menu aparece sem número.
    return {};
  }
}
