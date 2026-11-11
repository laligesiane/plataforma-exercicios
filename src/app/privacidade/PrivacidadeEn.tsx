import Link from "next/link";
import { EscolhaCookies } from "@/components/EscolhaCookies";
import { Lista, PaginaTexto, Secao } from "@/components/legal/PaginaTexto";
import { ATUALIZADO_EM, EMAIL_CONTATO } from "@/lib/contato";

const email = <a href={`mailto:${EMAIL_CONTATO}`} className="font-bold text-primaria hover:underline">{EMAIL_CONTATO}</a>;
const negrito = "text-tinta";

export function PrivacidadeEn() {
  return (
    <PaginaTexto
      titulo="Privacy policy"
      subtitulo={`Updated on ${ATUALIZADO_EM.en}`}
      aviso="This is a translation. If there is any difference, the Portuguese version prevails."
    >
      <p>
        Repasa (repasa.com.br) is a study platform for students and teachers: subjects, summaries, mind maps, exercises
        that explain every mistake, classes and a planner. This page explains, in plain words, what personal data we
        collect, what we use it for, who we share it with and how you control all of it, under Brazil&apos;s General Data
        Protection Law (LGPD, Law 13.709/2018).
      </p>

      <Secao titulo="1. Who looks after your data">
        <p>
          Repasa is the controller of the personal data processed on the site. For any question or request about your
          data, write to {email}. This is also the contact for our data protection officer.
        </p>
      </Secao>

      <Secao titulo="2. Data we collect">
        <Lista>
          <li><strong className={negrito}>Account data:</strong> name, email, password (stored encrypted, we never see it), account type (student or teacher), sign-up date and last sign-in.</li>
          <li><strong className={negrito}>If you sign in with Google:</strong> the name, email and profile photo of your Google account (see section 4).</li>
          <li><strong className={negrito}>What you create:</strong> subjects, summaries, mind maps, activities, exercises, classes, schedules, lessons, planner, public teacher page and files you upload (images, audio and calendar PDFs).</li>
          <li><strong className={negrito}>What you do while studying:</strong> exercise answers, right and wrong answers, reviews, questions sent to the teacher, written work and voice recordings (when the exercise asks for them), teacher corrections and focus mode progress.</li>
          <li><strong className={negrito}>Preferences:</strong> platform color, reading options, chosen voice, language and cookie choice.</li>
          <li><strong className={negrito}>Technical data:</strong> IP address, browser type and error logs, needed to run the site securely.</li>
          <li><strong className={negrito}>Usage statistics:</strong> only if you accept statistics cookies (see section 7).</li>
        </Lista>
        <p>We don&apos;t collect ID documents, address, phone number, payment data or sensitive data.</p>
      </Secao>

      <Secao titulo="3. What we use it for">
        <Lista>
          <li>Creating and keeping your account and letting you sign in securely.</li>
          <li>Showing your studies, correcting exercises and explaining mistakes.</li>
          <li>Connecting teachers and students in the same class: the teacher sees the name, email and results of the students in their classes; the student sees the teacher&apos;s name and the class content.</li>
          <li>Sending account emails: sign-up confirmation, sign-in code, password reset and class invitations. We don&apos;t send marketing.</li>
          <li>Improving Repasa, answering support requests and protecting the site against abuse.</li>
        </Lista>
        <p>
          The legal bases are performing the service you asked for (art. 7, V, LGPD), your consent for statistics cookies
          (art. 7, I) and our legitimate interest in keeping the site secure (art. 7, IX).
        </p>
        <p className="font-bold text-tinta">Repasa doesn&apos;t sell data, has no ads and never uses your data for advertising.</p>
      </Secao>

      <Secao titulo="4. Your Google account data" id="google">
        <p>
          The &quot;Continue with Google&quot; button only lets you sign in without creating a password. When you use it,
          Google sends us only your <strong className={negrito}>name, email and profile photo</strong> (&quot;openid&quot;,
          &quot;email&quot; and &quot;profile&quot; scopes).
        </p>
        <Lista>
          <li>We use this data only to create your account, identify you when you sign in and show your name on the platform.</li>
          <li>We don&apos;t access your Gmail, Google Drive, Google Calendar, contacts or any other data in your Google account.</li>
          <li>We don&apos;t share, sell or transfer this data to third parties, and we don&apos;t use it for advertising or to train artificial intelligence models.</li>
          <li>Repasa&apos;s &quot;Add to Google Calendar&quot; button doesn&apos;t use Google sign-in: it only gives you a calendar subscription link that you add yourself.</li>
        </Lista>
        <p>
          Our use of information received from Google APIs adheres to the{" "}
          <a href="https://developers.google.com/terms/api-services-user-data-policy" className="font-bold text-primaria hover:underline" target="_blank" rel="noreferrer">
            Google API Services User Data Policy
          </a>
          , including the Limited Use requirements. You can remove Repasa&apos;s access to your Google account at any time
          at{" "}
          <a href="https://myaccount.google.com/permissions" className="font-bold text-primaria hover:underline" target="_blank" rel="noreferrer">
            myaccount.google.com/permissions
          </a>
          .
        </p>
      </Secao>

      <Secao titulo="5. Who we share it with">
        <p>Only with services that make Repasa work, each one using the data only for that:</p>
        <Lista>
          <li><strong className={negrito}>Supabase:</strong> database, sign-in and files.</li>
          <li><strong className={negrito}>Vercel:</strong> site hosting.</li>
          <li><strong className={negrito}>Resend:</strong> sending account emails.</li>
          <li><strong className={negrito}>GitHub:</strong> stores the database backups, accessible only to the Repasa team.</li>
          <li><strong className={negrito}>Cloudflare:</strong> bot check on sign-up and sign-in (when enabled), with no advertising cookies.</li>
          <li><strong className={negrito}>Microsoft Azure:</strong> when you use the natural voice to listen to a summary, the text is sent to be turned into audio.</li>
          <li><strong className={negrito}>Anthropic:</strong> when you ask to generate exercises from a summary with AI, the summary text is sent to create the questions. When you ask to generate a summary from a PDF, slides or text, the text of that material is sent to write the summary (if the PDF is a scan with no text, the PDF itself is sent). These features only run when you click to use them.</li>
          <li><strong className={negrito}>Google Analytics:</strong> usage statistics, only with your permission.</li>
        </Lista>
        <p>
          Some of these services store data outside Brazil, with the safeguards required by the LGPD. We may also share
          data if a law or court order requires it.
        </p>
      </Secao>

      <Secao titulo="6. Children and teenagers">
        <p>
          Many Repasa students are minors. That&apos;s why we collect only what studying requires, show no ads and never use
          minors&apos; data for any other purpose. Users under 18 must use Repasa with the knowledge of a parent or guardian,
          and children under 12 only with the consent of a parent or guardian, who can ask for access to or deletion of
          the data at any time at {email}. Teachers who invite students who are minors declare that they have permission
          from the school or the family.
        </p>
      </Secao>

      <Secao titulo="7. Cookies" id="cookies">
        <p>
          <strong className={negrito}>Necessary:</strong> to keep you signed in and let Repasa remember your preferences
          (color, reading, language, focus mode), we use cookies and browser storage. The site doesn&apos;t work without
          them, so we don&apos;t ask permission for these.
        </p>
        <p>
          <strong className={negrito}>Statistics (Google Analytics):</strong> only with your permission, we count visits
          and which parts are used most (sign-ups, activities submitted, summaries created, games finished). We don&apos;t
          send your name, email or what you write, and Google&apos;s advertising signals are turned off. If you decline,
          nothing is sent.
        </p>
        {process.env.NEXT_PUBLIC_GA_ID && (
          <div className="rounded-2xl border border-linha bg-fundo p-4">
            <p className="mb-2 font-extrabold text-tinta">Your choice</p>
            <EscolhaCookies />
          </div>
        )}
      </Secao>

      <Secao titulo="8. How long we keep it">
        <p>
          We keep your data while your account exists. When the account is deleted, we erase its data within 30 days,
          except what the law requires us to keep longer. Backups are erased in their normal cycle, within 90 days.
          Technical access logs are kept for 6 months, as required by Brazil&apos;s Internet Civil Framework (Marco Civil da
          Internet).
        </p>
      </Secao>

      <Secao titulo="9. Your rights and how to delete your data" id="direitos">
        <p>Under the LGPD, you can ask at any time for:</p>
        <Lista>
          <li>confirmation that we process your data and a copy of it;</li>
          <li>correction of wrong data (you can fix your name yourself in your profile);</li>
          <li>deletion of your account and all your data;</li>
          <li>information about who we share it with;</li>
          <li>withdrawal of consent for statistics cookies, on this page or in your profile.</li>
        </Lista>
        <p>
          To ask, write to {email} from your account email. We answer within 15 days. You can also file a complaint with
          Brazil&apos;s National Data Protection Authority (ANPD).
        </p>
      </Secao>

      <Secao titulo="10. Security">
        <p>
          The connection to the site is always encrypted (HTTPS), passwords are stored encrypted and each person can only
          access what is theirs or their class&apos;s, through rules enforced directly in the database.
        </p>
      </Secao>

      <Secao titulo="11. Changes to this policy">
        <p>
          Repasa is new, so this policy may change. When there is an important change, we will announce it on the site
          beforehand. See also the{" "}
          <Link href="/termos" className="font-bold text-primaria hover:underline">terms of use</Link>.
        </p>
      </Secao>
    </PaginaTexto>
  );
}
