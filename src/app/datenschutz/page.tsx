import { OPERATOR } from "@/lib/legal";
import { getLang } from "@/lib/i18n";

export const metadata = { title: "Datenschutz – The Munich Circuit" };

// DRAFT based on standard German templates. Have it checked before the public launch.
export default async function Datenschutz() {
  const lang = await getLang();
  return (
    <div className="prose-legal max-w-2xl">
      <h1 className="text-3xl font-extrabold">Datenschutzerklärung</h1>
      {lang === "en" && (
        <p className="rounded-lg bg-sky-light p-3">This privacy policy is provided in German, the legally binding language. Contact us if you have any questions.</p>
      )}
      <p className="text-neutral-500">Stand: Dezember 2026</p>

      <h2>1. Verantwortlicher</h2>
      <p>
        {OPERATOR.name}, {OPERATOR.street}, {OPERATOR.city}<br />
        E-Mail: <a className="underline" href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a>
      </p>

      <h2>2. Worum es geht</h2>
      <p>
        „The Munich Circuit“ ist eine Fitness-Challenge von Mesh: Teilnehmende sammeln Stempel bei Partner-Studios und Run Clubs in
        München und schalten nach Abschluss einer Challenge einen Gutschein der jeweiligen Marke frei. Wir verarbeiten nur die Daten,
        die wir dafür brauchen.
      </p>

      <h2>3. Welche Daten wir verarbeiten</h2>
      <ul>
        <li><strong>Anmeldung:</strong> Vorname, Nachname, E-Mail-Adresse, Altersgruppe und Geschlecht (freiwillig), Zeitpunkt deiner Einwilligung, Sprache.</li>
        <li><strong>Herkunft der Anmeldung:</strong> über welchen Partner-Link (z. B. Studio- oder Marken-QR-Code) du zu uns gekommen bist.</li>
        <li><strong>Teilnahme:</strong> gewählte Challenges, Check-ins (Spot, Datum, Uhrzeit, zugeordnete Challenge), deine Antwort auf „Zum ersten Mal hier?“, Abschluss und zugeteilter Gutscheincode.</li>
        <li><strong>Nutzungsereignisse:</strong> z. B. Anmeldung, Login, Challenge beigetreten, Gutschein angesehen (mit Zeitpunkt), um den Ablauf der Challenge auszuwerten.</li>
        <li><strong>Technische Daten:</strong> beim Aufruf der Website verarbeitet unser Hosting-Anbieter automatisch Server-Logdaten (z. B. IP-Adresse, Zeitpunkt, aufgerufene Seite, Browser).</li>
      </ul>

      <h2>4. Zwecke und Rechtsgrundlagen</h2>
      <ul>
        <li>Durchführung der Challenge, Login per E-Mail-Link, Stempelkarte und Versand des Gutscheins: Art. 6 Abs. 1 lit. b DSGVO (Teilnahme) sowie deine Einwilligung, Art. 6 Abs. 1 lit. a DSGVO.</li>
        <li>Altersgruppe und Geschlecht (freiwillig, nur wenn angegeben) sowie Herkunft der Anmeldung für anonyme Auswertungen: deine Einwilligung, Art. 6 Abs. 1 lit. a DSGVO.</li>
        <li>Sicherer Betrieb der Website (Server-Logs): berechtigtes Interesse, Art. 6 Abs. 1 lit. f DSGVO.</li>
      </ul>
      <p>Du kannst deine Einwilligung jederzeit mit Wirkung für die Zukunft per E-Mail an uns widerrufen.</p>

      <h2>5. Weitergabe an Partner (nur anonym)</h2>
      <p>
        Partner-Studios, Run Clubs und Marken erhalten von uns <strong>keine personenbezogenen Daten</strong>. Wir geben ausschließlich
        zusammengefasste, anonyme Auswertungen weiter (z. B. Anzahl der Check-ins und Erstbesuche je Spot, Anzahl der Teilnehmenden und
        Abschlüsse je Challenge, Verteilung nach Altersgruppe oder Sportart). Rückschlüsse auf einzelne Personen sind dabei nicht möglich.
        Wenn du einen Gutschein im Shop einer Marke einlöst, gilt dort die Datenschutzerklärung der Marke.
      </p>

      <h2>6. Dienstleister (Auftragsverarbeiter)</h2>
      <ul>
        <li><strong>Supabase</strong> (Supabase Inc., USA) – Datenbank. Unsere Daten werden in einem Rechenzentrum in der EU (Irland) gespeichert.</li>
        <li><strong>Vercel</strong> (Vercel Inc., USA) – Hosting der Website.</li>
        <li><strong>Google</strong> (Google Ireland Ltd.) – Versand der Login- und Gutschein-E-Mails über Gmail.</li>
      </ul>
      <p>
        Mit allen Dienstleistern bestehen Verträge zur Auftragsverarbeitung (Art. 28 DSGVO). Soweit Daten in die USA übermittelt werden
        können, erfolgt dies auf Grundlage des EU-US Data Privacy Framework bzw. der EU-Standardvertragsklauseln.
      </p>

      <h2>6a. Karte und Bewertungen</h2>
      <p>
        Auf der Seite „Spots“ zeigen wir eine Karte. Die Kartendaten stammen von OpenStreetMap und werden vom Dienst
        OpenFreeMap (openfreemap.org, betrieben von Zsolt Ero) geladen. Dabei wird technisch bedingt deine IP-Adresse an
        OpenFreeMap übermittelt (berechtigtes Interesse an einer nutzbaren Karte, Art. 6 Abs. 1 lit. f DSGVO). Die Karte wird nur geladen, wenn du die Seite „Spots“ oder ein Spot-Profil öffnest. Beim Öffnen der Karte fragt dein Browser, ob deine Position angezeigt werden darf. Wenn du zustimmst, erscheint sie als blauer Punkt auf der Karte. Dein Standort wird dabei nur auf deinem Gerät verarbeitet und nicht an uns übertragen oder gespeichert.
      </p>
      <p>
        Wenn du einen Spot bewertest, veröffentlichen wir deine Bewertung mit deinem Vornamen und dem ersten Buchstaben deines
        Nachnamens. Du kannst deine Bewertung jederzeit ändern oder uns per E-Mail um Löschung bitten.
      </p>

      <h2>6b. Kontaktformular</h2>
      <p>
        Wenn du uns über das Kontaktformular schreibst, verarbeiten wir deine E-Mail-Adresse, deinen Namen (falls angegeben) und deine
        Nachricht, um deine Anfrage zu beantworten (Art. 6 Abs. 1 lit. b bzw. f DSGVO). Die Nachricht wird per E-Mail an uns
        weitergeleitet (Google Gmail) und zusätzlich in unserer Datenbank gespeichert. Wir löschen sie, sobald die Anfrage erledigt
        ist, spätestens nach 12 Monaten.
      </p>

      <h2>7. Cookies</h2>
      <p>
        Wir verwenden nur technisch notwendige Cookies: ein Login-Cookie (90 Tage), ein Cookie für deine Spracheinstellung und ein Cookie,
        das sich für 30 Tage merkt, über welchen Partner-Link du gekommen bist. Wir nutzen keine Werbe- oder Tracking-Cookies und keine
        externen Analyse-Tools. Schriftarten werden von unserem eigenen Server geladen.
      </p>

      <h2>8. Speicherdauer</h2>
      <p>
        Wir speichern deine Daten für die Dauer der Challenge und löschen sie spätestens 12 Monate nach deren Ende, sofern keine
        gesetzlichen Aufbewahrungspflichten entgegenstehen. Auf Wunsch löschen wir dein Konto jederzeit früher.
      </p>

      <h2>9. Deine Rechte</h2>
      <p>
        Du hast das Recht auf Auskunft (Art. 15), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18),
        Datenübertragbarkeit (Art. 20) und Widerspruch (Art. 21 DSGVO). Schreib uns dazu einfach eine E-Mail. Außerdem kannst du dich bei
        einer Datenschutz-Aufsichtsbehörde beschweren, z. B. beim Bayerischen Landesamt für Datenschutzaufsicht (BayLDA),
        Promenade 18, 91522 Ansbach.
      </p>

      <h2>10. Mindestalter</h2>
      <p>Die Teilnahme ist ab 16 Jahren möglich. Jüngere Teilnehmende brauchen die Zustimmung ihrer Eltern.</p>
    </div>
  );
}
