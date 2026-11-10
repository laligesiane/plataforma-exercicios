import { botaoPrimario } from "@/components/ui/estilos";
import { criarAtividade } from "./actions";

export function BotaoNovaAtividade({ rotulo }: { rotulo: string }) {
  return (
    <form action={criarAtividade}>
      <button type="submit" className={botaoPrimario}>
        {rotulo}
      </button>
    </form>
  );
}
