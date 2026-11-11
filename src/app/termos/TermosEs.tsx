import Link from "next/link";
import { Lista, PaginaTexto, Secao } from "@/components/legal/PaginaTexto";
import { ATUALIZADO_EM, EMAIL_CONTATO } from "@/lib/contato";

const email = <a href={`mailto:${EMAIL_CONTATO}`} className="font-bold text-primaria hover:underline">{EMAIL_CONTATO}</a>;

export function TermosEs() {
  return (
    <PaginaTexto
      titulo="Términos de uso"
      subtitulo={`Actualizados el ${ATUALIZADO_EM.es}`}
      aviso="Esta es una traducción. Si hay alguna diferencia, vale la versión en portugués."
    >
      <p>
        Al crear una cuenta o usar Repasa (repasa.com.br), aceptas estos términos y la{" "}
        <Link href="/privacidade" className="font-bold text-primaria hover:underline">política de privacidad</Link>.
      </p>

      <Secao titulo="1. Qué es Repasa">
        <p>
          Una plataforma de estudio: los alumnos organizan materias, resúmenes y mapas mentales y practican con ejercicios
          que explican cada error; los profesores crean grupos y actividades y siguen el progreso de sus alumnos.
        </p>
      </Secao>

      <Secao titulo="2. Lanzamiento gratis e ilimitado">
        <p>
          Repasa acaba de lanzarse. Durante el lanzamiento todo es gratis y sin límites. Algunas funciones pueden cambiar,
          dejar de funcionar por un tiempo o tener errores. En el futuro podemos crear planes de pago: si eso pasa,
          avisaremos antes, nada de lo que ya creaste se borrará por ese motivo y quien creó su cuenta durante el
          lanzamiento (miembro fundador) tendrá condiciones especiales. Repasa nunca tendrá anuncios.
        </p>
      </Secao>

      <Secao titulo="3. Tu cuenta">
        <Lista>
          <li>Usa datos verdaderos y mantén tu contraseña en secreto. Lo que se haga en tu cuenta es tu responsabilidad.</li>
          <li>Los menores de 18 años deben usar Repasa con el conocimiento de un responsable; los menores de 12 años, solo con el consentimiento de uno de sus padres o responsables.</li>
          <li>Puedes eliminar tu cuenta en cualquier momento desde tu perfil.</li>
        </Lista>
      </Secao>

      <Secao titulo="4. Profesores y grupos">
        <Lista>
          <li>Invita solo a personas que quieren participar en tu grupo. No uses las invitaciones para escribir a desconocidos.</li>
          <li>Al invitar a alumnos menores de edad, declaras tener la autorización de la escuela o de la familia.</li>
          <li>Usa los datos de tus alumnos (nombre, correo, respuestas) solo para seguir sus estudios.</li>
        </Lista>
      </Secao>

      <Secao titulo="5. Tu contenido">
        <p>
          Lo que creas (resúmenes, actividades, ejercicios) sigue siendo tuyo. Solo nos autorizas a guardar, mostrar y
          procesar ese contenido para que Repasa funcione, por ejemplo para mostrar una actividad pública o generar el
          audio de un resumen. Publica solo lo que tienes derecho a usar.
        </p>
      </Secao>

      <Secao titulo="6. Lo que no está permitido">
        <Lista>
          <li>Publicar contenido ilegal, ofensivo, discriminatorio, sexual o que exponga a otras personas.</li>
          <li>Enviar spam, intentar acceder a cuentas o datos de otras personas o perjudicar el funcionamiento del sitio.</li>
          <li>Copiar contenido de otros profesores como si fuera tuyo.</li>
        </Lista>
        <p>Podemos eliminar contenido o suspender cuentas que no respeten estas reglas.</p>
      </Secao>

      <Secao titulo="7. Responsabilidad">
        <p>
          Hacemos lo posible para que Repasa funcione bien y con seguridad, pero, por ser nueva, se ofrece tal como está.
          Las correcciones automáticas y los ejercicios generados con IA pueden tener errores: si tienes dudas, consulta a
          tu profesor o tu material.
        </p>
      </Secao>

      <Secao titulo="8. Contacto y cambios">
        <p>
          Dudas, sugerencias o quejas: {email} o la página de{" "}
          <Link href="/sugestoes" className="font-bold text-primaria hover:underline">sugerencias</Link>. Si estos términos
          cambian de forma importante, lo avisaremos en el sitio. Se rigen por las leyes de Brasil.
        </p>
      </Secao>
    </PaginaTexto>
  );
}
