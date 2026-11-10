import { NextResponse, type NextRequest } from "next/server";
import { ehUuid } from "@/lib/atividades/modelo";

/** O formulário da aba Resumos escolhe a turma; daqui o professor vai para o editor de resumo daquela turma. */
export function GET(req: NextRequest) {
  const turma = req.nextUrl.searchParams.get("turma") ?? "";
  const destino = ehUuid(turma) ? `/professor/turmas/${turma}/resumos/novo` : "/professor/resumos";
  return NextResponse.redirect(new URL(destino, req.url));
}
