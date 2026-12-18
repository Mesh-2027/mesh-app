import Link from "next/link";
import { contactAction } from "@/app/actions/contact";
import type { PartnerForm as Form } from "@/lib/partnerCopy";

type ContactCopy = { name: string; email: string; send: string; privacy: string; privacyLink: string };

// Partner request form for studios / run clubs and brands (Patrick, Dec 18): nothing prefilled,
// a few questions per partner type; the answers arrive as one mail.
export function PartnerForm(props: {
  topic: "studio" | "brand";
  f: Form;
  c: ContactCopy;
  optional: string;
  brandTags: Record<string, string>;
  values: Record<string, string>;
  error: string;
}) {
  const { topic, f, c, values: v, error } = props;
  const label = (text: string, name: string) => (f.required.includes(name) ? `${text} *` : `${text} ${props.optional}`);
  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-1 text-3xl font-extrabold">{f.title}</h1>
      <p className="mb-6 text-sm text-neutral-600">{f.lead}</p>
      {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <form action={contactAction} className="card space-y-4">
        <input type="hidden" name="topic" value={topic} />
        {f.fields.map((x) => {
          const id = `p-${x.name}`;
          const opts = x.options === "brandTags" ? Object.values(props.brandTags) : x.options ?? [];
          if (x.kind === "radio" || x.kind === "checks") {
            const picked = (v[x.name] || "").split(", ");
            return (
              <fieldset key={x.name}>
                <legend className="label">{label(x.label, x.name)}</legend>
                <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                  {opts.map((o) => (
                    <label key={o} className="flex items-center gap-2">
                      <input type={x.kind === "radio" ? "radio" : "checkbox"} name={x.name} value={o} defaultChecked={picked.includes(o)} /> {o}
                    </label>
                  ))}
                </div>
              </fieldset>
            );
          }
          return (
            <div key={x.name}>
              <label className="label" htmlFor={id}>{label(x.label, x.name)}</label>
              {x.kind === "select" ? (
                <select id={id} className="input" name={x.name} defaultValue={v[x.name] || ""}>
                  <option value="">–</option>
                  {opts.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : (
                <input id={id} className="input" type={x.input || "text"} name={x.name} required={f.required.includes(x.name)} maxLength={300}
                  placeholder={x.ph} defaultValue={v[x.name] || ""} autoComplete={x.auto} />
              )}
            </div>
          );
        })}
        <div>
          <label className="label" htmlFor="c-name">{c.name}</label>
          <input id="c-name" className="input" name="name" maxLength={120} defaultValue={v.name || ""} autoComplete="name" />
        </div>
        <div>
          <label className="label" htmlFor="c-email">{c.email} *</label>
          <input id="c-email" className="input" type="email" name="email" required defaultValue={v.email || ""} autoComplete="email" />
        </div>
        <div>
          <label className="label" htmlFor="c-msg">{f.goal} {props.optional}</label>
          <textarea id="c-msg" className="input min-h-28" name="message" maxLength={5000} placeholder={f.goalPh} defaultValue={v.message || ""} />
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
