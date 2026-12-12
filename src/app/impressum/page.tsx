import { OPERATOR } from "@/lib/legal";

export const metadata = { title: "Impressum – The Munich Circuit" };

export default function Impressum() {
  return (
    <div className="prose-legal max-w-2xl">
      <h1 className="text-3xl font-extrabold">Impressum</h1>
      <h2>Angaben gemäß § 5 DDG</h2>
      <p>
        {OPERATOR.name}<br />
        {OPERATOR.street}<br />
        {OPERATOR.city}
      </p>
      <h2>Kontakt</h2>
      <p>E-Mail: <a className="underline" href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a></p>
      <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
      <p>{OPERATOR.name}, {OPERATOR.street}, {OPERATOR.city}</p>
      <h2>Haftung für Inhalte</h2>
      <p>
        Als Diensteanbieter sind wir für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Wir sind
        jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach Umständen zu forschen,
        die auf eine rechtswidrige Tätigkeit hinweisen. Bei Bekanntwerden von Rechtsverletzungen entfernen wir diese Inhalte umgehend.
      </p>
      <h2>Haftung für Links</h2>
      <p>
        Unser Angebot enthält Links zu externen Websites Dritter (z. B. Partner-Studios, Marken-Shops, Google Maps), auf deren Inhalte
        wir keinen Einfluss haben. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber verantwortlich.
      </p>
      <h2>Verbraucherstreitbeilegung</h2>
      <p>Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
    </div>
  );
}
