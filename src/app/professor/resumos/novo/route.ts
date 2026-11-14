import { NextResponse, type NextRequest } from "next/server";
import { ehUuid } from "@/lib/atividades/modelo";

/**
 * O formulário da aba Resumos escolhe a turma; daqui o professor vai para o editor de resumo daquela turma.
 * Sem turma ("Sem turma, só você vê"), vai para o editor do resumo que fica só com ele.
 */
export function GET(req: NextRequest) {
  const turma = req.nextUrl.searchParams.get("turma") ?? "";
  const destino = ehUuid(turma) ? `/professor/turmas/${turma}/resumos/novo` : "/professor/resumos/pessoal/novo";
  return NextResponse.redirect(new URL(destino, req.url));
}
