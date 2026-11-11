import { obterDicionario } from "@/i18n/servidor";
import { irParaCodigo } from "@/app/t/[codigo]/actions";
import { botaoSecundario, campo } from "@/components/ui/estilos";

/** "Tenho um código": o aluno digita o código que o professor mostrou e entra na turma. */
/** compacto: sem fundo e com o rótulo só para leitor de tela, para usar dentro de outro cartão. */
export async function CampoCodigoTurma({ invalido, compacto }: { invalido?: boolean; compacto?: boolean }) {
  const tx = (await obterDicionario()).turma;
  return (
    <form action={irParaCodigo} className={compacto ? "mt-3" : "mt-6 rounded-2xl bg-suave p-4"}>
      <label htmlFor="codigo-turma" className={compacto ? "sr-only" : "text-sm font-bold"}>
        {tx.codigoPergunta}
      </label>
      <div className={`${compacto ? "" : "mt-2 "}flex gap-2`}>
        <input
          id="codigo-turma"
          name="codigo"
          required
          maxLength={8}
          autoComplete="off"
          autoCapitalize="characters"
          placeholder={tx.codigoExemplo}
          className={`${campo} font-mono tracking-widest uppercase`}
        />
        <button type="submit" className={`${botaoSecundario} shrink-0`}>
          {tx.entrar}
        </button>
      </div>
      {invalido && (
        <p role="alert" className="mt-2 text-sm text-erro">
          {tx.codigoInvalido}
        </p>
      )}
    </form>
  );
}
