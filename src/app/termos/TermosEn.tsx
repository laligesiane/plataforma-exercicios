import Link from "next/link";
import { Lista, PaginaTexto, Secao } from "@/components/legal/PaginaTexto";
import { ATUALIZADO_EM, EMAIL_CONTATO } from "@/lib/contato";

const email = <a href={`mailto:${EMAIL_CONTATO}`} className="font-bold text-primaria hover:underline">{EMAIL_CONTATO}</a>;

export function TermosEn() {
  return (
    <PaginaTexto
      titulo="Terms of use"
      subtitulo={`Updated on ${ATUALIZADO_EM.en}`}
      aviso="This is a translation. If there is any difference, the Portuguese version prevails."
    >
      <p>
        By creating an account or using Repasa (repasa.com.br), you agree to these terms and to the{" "}
        <Link href="/privacidade" className="font-bold text-primaria hover:underline">privacy policy</Link>.
      </p>

      <Secao titulo="1. What Repasa is">
        <p>
          A study platform: students organize subjects, summaries and mind maps and practice with exercises that explain
          every mistake; teachers create classes and activities and follow their students&apos; progress.
        </p>
      </Secao>

      <Secao titulo="2. Free and unlimited launch">
        <p>
          Repasa has just launched. During the launch everything is free and unlimited. Some features may change, be
          unavailable for a while or have bugs. We may create paid plans in the future: if that happens, we will let you
          know in advance, nothing you have already created will be deleted because of it, and anyone who created their
          account during the launch (founding member) will get special terms. Repasa will never have ads.
        </p>
      </Secao>

      <Secao titulo="3. Your account">
        <Lista>
          <li>Use true information and keep your password secret. Whatever is done in your account is your responsibility.</li>
          <li>Users under 18 must use Repasa with the knowledge of a parent or guardian; children under 12 only with the consent of a parent or guardian.</li>
          <li>You can delete your account at any time from your profile.</li>
        </Lista>
      </Secao>

      <Secao titulo="4. Teachers and classes">
        <Lista>
          <li>Only invite people who want to join your class. Don&apos;t use invitations to message people you don&apos;t know.</li>
          <li>When you invite students who are minors, you declare that you have permission from the school or the family.</li>
          <li>Use your students&apos; data (name, email, answers) only to follow their studies.</li>
        </Lista>
      </Secao>

      <Secao titulo="5. Your content">
        <p>
          What you create (summaries, activities, exercises) remains yours. You only authorize us to store, display and
          process that content so Repasa can work, for example to show a public activity or create the audio of a
          summary. Only publish what you have the right to use.
        </p>
      </Secao>

      <Secao titulo="6. What is not allowed">
        <Lista>
          <li>Publishing illegal, offensive, discriminatory or sexual content, or content that exposes other people.</li>
          <li>Sending spam, trying to access other people&apos;s accounts or data, or disrupting the site.</li>
          <li>Copying other teachers&apos; content as if it were yours.</li>
        </Lista>
        <p>We may remove content or suspend accounts that break these rules.</p>
      </Secao>

      <Secao titulo="7. Liability">
        <p>
          We do our best to make Repasa work well and safely, but, since it is new, it is offered as is. Automatic
          corrections and AI-generated exercises may contain mistakes: when in doubt, check with your teacher or your
          materials.
        </p>
      </Secao>

      <Secao titulo="8. Contact and changes">
        <p>
          Questions, suggestions or complaints: {email} or the{" "}
          <Link href="/sugestoes" className="font-bold text-primaria hover:underline">feedback</Link> page. If these terms
          change in an important way, we will announce it on the site. They are governed by the laws of Brazil.
        </p>
      </Secao>
    </PaginaTexto>
  );
}
