import Link from "next/link";
import { EscolhaCookies } from "@/components/EscolhaCookies";
import { Lista, PaginaTexto, Secao } from "@/components/legal/PaginaTexto";
import { ATUALIZADO_EM, EMAIL_CONTATO } from "@/lib/contato";

const email = <a href={`mailto:${EMAIL_CONTATO}`} className="font-bold text-primaria hover:underline">{EMAIL_CONTATO}</a>;
const negrito = "text-tinta";

export function PrivacidadeEs() {
  return (
    <PaginaTexto
      titulo="Política de privacidad"
      subtitulo={`Actualizada el ${ATUALIZADO_EM.es}`}
      aviso="Esta es una traducción. Si hay alguna diferencia, vale la versión en portugués."
    >
      <p>
        Repasa (repasa.com.br) es una plataforma de estudio para alumnos y profesores: materias, resúmenes, mapas
        mentales, ejercicios que explican cada error, grupos y agenda. Esta página explica, con palabras sencillas, qué
        datos personales recogemos, para qué los usamos, con quién los compartimos y cómo controlas todo eso, según la Ley
        General de Protección de Datos de Brasil (LGPD, Ley 13.709/2018).
      </p>

      <Secao titulo="1. Quién cuida tus datos">
        <p>
          Repasa es la responsable de los datos personales tratados en el sitio. Para cualquier duda o pedido sobre tus
          datos, escribe a {email}. Ese es también el contacto de la persona encargada del tratamiento de datos.
        </p>
      </Secao>

      <Secao titulo="2. Datos que recogemos">
        <Lista>
          <li><strong className={negrito}>Datos de la cuenta:</strong> nombre, correo, contraseña (guardada cifrada, nunca la vemos), tipo de cuenta (alumno o profesor), fecha de registro y último acceso.</li>
          <li><strong className={negrito}>Si entras con Google:</strong> nombre, correo y foto de perfil de tu cuenta de Google (ver sección 4).</li>
          <li><strong className={negrito}>Lo que creas:</strong> materias, resúmenes, mapas mentales, actividades, ejercicios, grupos, horarios, clases, agenda, página pública de profesor y archivos que envías (imágenes, audios y PDF de calendario).</li>
          <li><strong className={negrito}>Lo que haces al estudiar:</strong> respuestas de los ejercicios, aciertos y errores, repasos, dudas enviadas al profesor, producciones escritas y grabaciones de voz (cuando el ejercicio lo pide), correcciones del profesor y progreso del modo foco.</li>
          <li><strong className={negrito}>Preferencias:</strong> color de la plataforma, opciones de lectura, voz elegida, idioma y elección sobre cookies.</li>
          <li><strong className={negrito}>Datos técnicos:</strong> dirección IP, tipo de navegador y registros de error, necesarios para que el sitio funcione con seguridad.</li>
          <li><strong className={negrito}>Estadísticas de uso:</strong> solo si aceptas las cookies de estadística (ver sección 7).</li>
        </Lista>
        <p>No recogemos documentos, dirección, teléfono, datos de pago ni datos sensibles.</p>
      </Secao>

      <Secao titulo="3. Para qué los usamos">
        <Lista>
          <li>Crear y mantener tu cuenta y dejarte entrar con seguridad.</li>
          <li>Mostrar tus estudios, corregir ejercicios y explicar los errores.</li>
          <li>Conectar al profesor con los alumnos del mismo grupo: el profesor ve el nombre, el correo y el desempeño de los alumnos de sus grupos; el alumno ve el nombre del profesor y el contenido del grupo.</li>
          <li>Enviar correos de la cuenta: confirmación de registro, código de acceso, cambio de contraseña e invitaciones a grupos. No enviamos publicidad.</li>
          <li>Mejorar Repasa, responder pedidos de soporte y proteger el sitio contra abusos.</li>
        </Lista>
        <p>
          Las bases legales son la ejecución del servicio que pediste (art. 7º, V, de la LGPD), tu consentimiento para las
          cookies de estadística (art. 7º, I) y el interés legítimo en mantener el sitio seguro (art. 7º, IX).
        </p>
        <p className="font-bold text-tinta">Repasa no vende datos, no tiene anuncios y nunca usa tus datos para publicidad.</p>
      </Secao>

      <Secao titulo="4. Datos de tu cuenta de Google" id="google">
        <p>
          El botón &quot;Continuar con Google&quot; sirve solo para que entres sin crear contraseña. Cuando lo usas, Google
          nos envía solo tu <strong className={negrito}>nombre, correo y foto de perfil</strong> (permisos
          &quot;openid&quot;, &quot;email&quot; y &quot;profile&quot;).
        </p>
        <Lista>
          <li>Usamos esos datos solo para crear tu cuenta, identificarte al entrar y mostrar tu nombre en la plataforma.</li>
          <li>No accedemos a tu Gmail, Google Drive, Google Calendar, contactos ni a ningún otro dato de tu cuenta de Google.</li>
          <li>No compartimos, vendemos ni transferimos esos datos a terceros, y no los usamos para publicidad ni para entrenar modelos de inteligencia artificial.</li>
          <li>El botón &quot;Agregar a Google Calendar&quot; de Repasa no usa el acceso de Google: solo entrega un enlace de suscripción al calendario, que agregas por tu cuenta.</li>
        </Lista>
        <p>
          El uso de la información recibida de las API de Google sigue la{" "}
          <a href="https://developers.google.com/terms/api-services-user-data-policy" className="font-bold text-primaria hover:underline" target="_blank" rel="noreferrer">
            Política de Datos del Usuario de los Servicios de API de Google
          </a>
          , incluidos los requisitos de Uso Limitado. Puedes quitar el acceso de Repasa a tu cuenta de Google cuando
          quieras en{" "}
          <a href="https://myaccount.google.com/permissions" className="font-bold text-primaria hover:underline" target="_blank" rel="noreferrer">
            myaccount.google.com/permissions
          </a>
          .
        </p>
      </Secao>

      <Secao titulo="5. Con quién los compartimos">
        <p>Solo con servicios que hacen funcionar Repasa, y cada uno usa los datos solo para eso:</p>
        <Lista>
          <li><strong className={negrito}>Supabase:</strong> base de datos, acceso y archivos.</li>
          <li><strong className={negrito}>Vercel:</strong> alojamiento del sitio.</li>
          <li><strong className={negrito}>Resend:</strong> envío de los correos de la cuenta.</li>
          <li><strong className={negrito}>GitHub:</strong> guarda las copias de seguridad de la base de datos, con acceso solo del equipo de Repasa.</li>
          <li><strong className={negrito}>Cloudflare:</strong> verificación contra robots en el registro y el acceso (cuando está activada), sin cookies de publicidad.</li>
          <li><strong className={negrito}>Microsoft Azure:</strong> cuando usas la voz natural para escuchar un resumen, el texto se envía para convertirlo en audio.</li>
          <li><strong className={negrito}>Anthropic:</strong> cuando pides generar ejercicios de un resumen con IA, el texto del resumen se envía para crear las preguntas. Cuando pides generar un resumen de un PDF, diapositivas o texto, el texto de ese material se envía para escribir el resumen (si el PDF es un escaneo sin texto, se envía el propio PDF). Estas funciones solo se usan cuando haces clic en ellas.</li>
          <li><strong className={negrito}>Google Analytics:</strong> estadísticas de uso, solo con tu permiso.</li>
        </Lista>
        <p>
          Algunos de estos servicios guardan datos fuera de Brasil, con las garantías de protección previstas en la LGPD.
          También podemos compartir datos si una ley u orden judicial lo exige.
        </p>
      </Secao>

      <Secao titulo="6. Niños y adolescentes">
        <p>
          Muchos alumnos de Repasa son menores de edad. Por eso recogemos solo lo necesario para estudiar, no mostramos
          anuncios y no usamos datos de menores para ninguna otra finalidad. Los menores de 18 años deben usar Repasa con
          el conocimiento de un responsable, y los niños menores de 12 años solo con el consentimiento de uno de sus padres
          o responsables, que puede pedir acceso o eliminación de los datos en cualquier momento escribiendo a {email}. Los
          profesores que invitan a alumnos menores declaran tener la autorización de la escuela o de la familia.
        </p>
      </Secao>

      <Secao titulo="7. Cookies" id="cookies">
        <p>
          <strong className={negrito}>Necesarias:</strong> para que entres en tu cuenta y Repasa recuerde tus
          preferencias (color, lectura, idioma, modo foco), usamos cookies y el almacenamiento del navegador. Sin ellas el
          sitio no funciona, por eso no pedimos permiso para estas.
        </p>
        <p>
          <strong className={negrito}>Estadística (Google Analytics):</strong> solo con tu permiso, contamos visitas y qué
          partes se usan más (registros, actividades enviadas, resúmenes creados, juegos terminados). No enviamos tu nombre,
          tu correo ni lo que escribes, y las señales de publicidad de Google están desactivadas. Si no aceptas, no se
          envía nada.
        </p>
        {process.env.NEXT_PUBLIC_GA_ID && (
          <div className="rounded-2xl border border-linha bg-fundo p-4">
            <p className="mb-2 font-extrabold text-tinta">Tu elección</p>
            <EscolhaCookies />
          </div>
        )}
      </Secao>

      <Secao titulo="8. Cuánto tiempo los guardamos">
        <p>
          Guardamos tus datos mientras tu cuenta exista. Cuando se elimina la cuenta, borramos sus datos en un plazo de 30
          días, salvo lo que la ley obligue a guardar por más tiempo. Las copias de seguridad se borran en su ciclo normal,
          en un plazo de 90 días. Los registros técnicos de acceso se guardan 6 meses, como exige el Marco Civil de
          Internet de Brasil.
        </p>
      </Secao>

      <Secao titulo="9. Tus derechos y cómo borrar tus datos" id="direitos">
        <p>Según la LGPD, puedes pedir en cualquier momento:</p>
        <Lista>
          <li>confirmación de que tratamos tus datos y una copia de ellos;</li>
          <li>corrección de datos equivocados (el nombre lo corriges tú en tu perfil);</li>
          <li>eliminación de tu cuenta y de todos tus datos;</li>
          <li>información sobre con quién los compartimos;</li>
          <li>retirar el consentimiento de las cookies de estadística, en esta página o en tu perfil.</li>
        </Lista>
        <p>
          Para pedirlo, escribe a {email} desde el correo de tu cuenta. Respondemos en un plazo de 15 días. También puedes
          presentar una queja ante la Autoridad Nacional de Protección de Datos de Brasil (ANPD).
        </p>
      </Secao>

      <Secao titulo="10. Seguridad">
        <p>
          La conexión con el sitio siempre está cifrada (HTTPS), las contraseñas se guardan cifradas y cada persona solo
          accede a lo que es suyo o de su grupo, con reglas aplicadas directamente en la base de datos.
        </p>
      </Secao>

      <Secao titulo="11. Cambios en esta política">
        <p>
          Repasa es nueva, así que esta política puede cambiar. Cuando haya un cambio importante, lo avisaremos antes en el
          sitio. Consulta también los{" "}
          <Link href="/termos" className="font-bold text-primaria hover:underline">términos de uso</Link>.
        </p>
      </Secao>
    </PaginaTexto>
  );
}
