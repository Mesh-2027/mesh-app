import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { contactAction } from "@/app/actions/contact";
import { partnerCopy } from "@/lib/partnerCopy";
import { PartnerForm } from "./PartnerForm";

export const metadata = { title: "Kontakt – The Munich Circuit" };

export default async function ContactPage({ searchParams }: PageProps<"/kontakt">) {
  const sp = await searchParams;
  const { t, lang } = await getT();
  const c = t.contact;
  const user = await currentUser();
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  // Coming from a partner page: studios and brands get their own short form with nothing
  // filled in (Patrick, Dec 18).
  const topic = str(sp.topic);
  const partnerTopic = topic === "studio" || topic === "brand" ? topic : null;
  const pc = partnerCopy(lang);
  const email = str(sp.email) || (partnerTopic ? "" : user?.email || "");
  const name = str(sp.name) || (partnerTopic || !user ? "" : `${user.first_name} ${user.last_name}`.trim());

  if (sp.sent) {
    return (
      <div className="mx-auto max-w-lg">
        <h1 className="mb-4 text-3xl font-extrabold">{c.title}</h1>
        <div className="card text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-burgundy text-2xl text-white">✓</div>
          <p>{c.sent.replace("{email}", email)}</p>
          <Link href={user ? "/me" : "/"} className="btn mt-6 w-full">{user ? t.nav.myCircuit : "The Munich Circuit"}</Link>
        </div>
      </div>
    );
  }

  const error =
    sp.error === "email" ? c.errorEmail : sp.error === "message" ? c.errorMessage : sp.error === "limit" ? c.errorLimit : sp.error === "send" ? c.errorSend
    : "";

  if (partnerTopic) {
    const f = partnerTopic === "brand" ? pc.brands.form : pc.studios.form;
    const values = Object.fromEntries(Object.entries(sp).map(([k, x]) => [k, str(x)]));
    return (
      <PartnerForm topic={partnerTopic} f={f} c={c} optional={lang === "en" ? "(optional)" : "(optional)"}
        brandTags={t.brandTags} values={values} error={sp.error === "partner" ? f.error : error} />
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-1 text-3xl font-extrabold">{c.title}</h1>
      <p className="mb-6 text-sm text-neutral-600">{c.lead}</p>
      {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <form action={contactAction} className="card space-y-4">
        <div>
          <label className="label" htmlFor="c-email">{c.email} *</label>
          <input id="c-email" className="input" type="email" name="email" required defaultValue={email} autoComplete="email" />
        </div>
        <div>
          <label className="label" htmlFor="c-name">{c.name}</label>
          <input id="c-name" className="input" name="name" defaultValue={name} autoComplete="name" />
        </div>
        <div>
          <label className="label" htmlFor="c-msg">{c.message} *</label>
          <textarea id="c-msg" className="input min-h-36" name="message" required minLength={10} maxLength={5000}  />
        </div>
        {/* Honeypot for bots, hidden from people and screen readers. */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        <button className="btn w-full">{c.send}</button>
        <p className="text-xs text-neutral-500">
          {c.privacy} <Link href="/datenschutz" className="underline">{c.privacyLink}</Link>.
        </p>
      </form>
    </div>
  );
}
