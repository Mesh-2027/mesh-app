import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { contactAction } from "@/app/actions/contact";
import { partnerCopy } from "@/lib/partnerCopy";

export const metadata = { title: "Kontakt – The Munich Circuit" };

export default async function ContactPage({ searchParams }: PageProps<"/kontakt">) {
  const sp = await searchParams;
  const { t, lang } = await getT();
  const c = t.contact;
  const user = await currentUser();
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  // Coming from a partner page: start the message for them. Brands get their own form with
  // nothing filled in (Patrick, Dec 18).
  const topic = str(sp.topic);
  const isBrand = topic === "brand";
  const pc = partnerCopy(lang);
  const draft = topic === "studio" ? pc.studios.contactTopic : "";
  const email = str(sp.email) || (isBrand ? "" : user?.email || "");
  const name = str(sp.name) || (isBrand || !user ? "" : `${user.first_name} ${user.last_name}`.trim());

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
    : sp.error === "brand" ? pc.brands.form.errorBrand : "";

  if (isBrand) {
    const f = pc.brands.form;
    const v = (k: string) => str(sp[k]);
    return (
      <div className="mx-auto max-w-lg">
        <h1 className="mb-1 text-3xl font-extrabold">{f.title}</h1>
        <p className="mb-6 text-sm text-neutral-600">{f.lead}</p>
        {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <form action={contactAction} className="card space-y-4">
          <input type="hidden" name="topic" value="brand" />
          <div>
            <label className="label" htmlFor="b-brand">{f.brand} *</label>
            <input id="b-brand" className="input" name="brand" required maxLength={120} defaultValue={v("brand")} autoComplete="organization" />
          </div>
          <div>
            <label className="label" htmlFor="b-url">{f.url} *</label>
            <input id="b-url" className="input" name="url" required maxLength={300} placeholder={f.urlPh} defaultValue={v("url")} autoComplete="url" />
          </div>
          <div>
            <label className="label" htmlFor="b-ig">{f.instagram}</label>
            <input id="b-ig" className="input" name="instagram" maxLength={120} placeholder={f.instagramPh} defaultValue={v("instagram")} />
          </div>
          <div>
            <label className="label" htmlFor="b-cat">{f.category}</label>
            <select id="b-cat" className="input" name="category" defaultValue={v("category")}>
              <option value="">{f.categoryNone}</option>
              {Object.entries(t.brandTags).map(([k, label]) => (
                <option key={k} value={label}>{label}</option>
              ))}
            </select>
          </div>
          <fieldset>
            <legend className="label">{f.market}</legend>
            <div className="flex gap-6 text-sm">
              <label className="flex items-center gap-2"><input type="radio" name="munich" value={f.marketYes} defaultChecked={v("munich") === f.marketYes} /> {f.marketYes}</label>
              <label className="flex items-center gap-2"><input type="radio" name="munich" value={f.marketNo} defaultChecked={v("munich") === f.marketNo} /> {f.marketNo}</label>
            </div>
          </fieldset>
          <div>
            <label className="label" htmlFor="c-name">{c.name}</label>
            <input id="c-name" className="input" name="name" maxLength={120} defaultValue={name} autoComplete="name" />
          </div>
          <div>
            <label className="label" htmlFor="b-role">{f.role}</label>
            <input id="b-role" className="input" name="role" maxLength={120} placeholder={f.rolePh} defaultValue={v("role")} autoComplete="organization-title" />
          </div>
          <div>
            <label className="label" htmlFor="c-email">{c.email} *</label>
            <input id="c-email" className="input" type="email" name="email" required defaultValue={email} autoComplete="email" />
          </div>
          <div>
            <label className="label" htmlFor="c-msg">{f.goal}</label>
            <textarea id="c-msg" className="input min-h-28" name="message" maxLength={5000} placeholder={f.goalPh} defaultValue={v("message")} />
          </div>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
          <button className="btn w-full">{c.send}</button>
          <p className="text-xs text-neutral-500">
            {c.privacy} <Link href="/datenschutz" className="underline">{c.privacyLink}</Link>.
          </p>
        </form>
      </div>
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
          <textarea id="c-msg" className="input min-h-36" name="message" required minLength={10} maxLength={5000} defaultValue={draft} />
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
