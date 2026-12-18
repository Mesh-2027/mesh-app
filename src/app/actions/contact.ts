"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { currentUser, track } from "@/lib/auth";
import { q, q1 } from "@/lib/db";
import { CONTACT_TO } from "@/lib/legal";
import { sendMail } from "@/lib/mail";
import { partnerCopy } from "@/lib/partnerCopy";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function contactAction(form: FormData) {
  // Honeypot: real people never fill this hidden field, bots usually do.
  if (String(form.get("website") || "")) redirect("/kontakt?sent=1");

  const name = String(form.get("name") || "").trim().slice(0, 120);
  const email = String(form.get("email") || "").trim().slice(0, 200);
  let message = String(form.get("message") || "").trim().slice(0, 5000);
  // Partner request forms (studios / brands): extra fields, collected into the message.
  const topic = form.get("topic");
  const pf = topic === "brand" ? partnerCopy("de").brands.form : topic === "studio" ? partnerCopy("de").studios.form : null;
  const extra = pf
    ? pf.fields.map((x) => ({ x, value: form.getAll(x.name).map((v) => String(v).trim().slice(0, 300)).filter(Boolean).join(", ") }))
    : [];
  // Keep what they typed when the form comes back with an error.
  const keepParams = new URLSearchParams({ email, name, ...(pf ? { topic: String(topic), message, ...Object.fromEntries(extra.map((e) => [e.x.name, e.value])) } : {}) });
  const keep = `&${keepParams.toString()}`;
  if (!EMAIL_RE.test(email)) redirect(`/kontakt?error=email${keep}`);
  if (pf) {
    if (extra.some((e) => pf.required.includes(e.x.name) && !e.value)) redirect(`/kontakt?error=partner${keep}`);
    message = [
      pf.title,
      ...extra.filter((e) => e.value).map((e) => `${e.x.label}: ${e.value}`),
      ``,
      `${pf.goal} ${message || "(nicht angegeben)"}`,
    ].join("\n");
  } else if (message.length < 10) redirect(`/kontakt?error=message${keep}`);

  const h = await headers();
  const ip = (h.get("x-forwarded-for") || "").split(",")[0].trim();
  // At most 5 messages per hour from the same address or email.
  const recent = await q1<{ n: number }>(
    "select count(*)::int as n from contact_messages where created_at > now() - interval '1 hour' and (email = $1 or (ip <> '' and ip = $2))",
    [email.toLowerCase(), ip],
  );
  if ((recent?.n ?? 0) >= 5) redirect(`/kontakt?error=limit${keep}`);

  const user = await currentUser();
  await q("insert into contact_messages (profile_id, name, email, message, ip) values ($1, $2, $3, $4, $5)", [
    user?.id ?? null, name, email.toLowerCase(), message, ip,
  ]);
  const body = [
    `Neue Nachricht über das Kontaktformular`,
    ``,
    `Von: ${name || "(kein Name)"} <${email}>`,
    user ? `Konto: ${user.first_name} ${user.last_name} (${user.email})` : `Konto: nicht eingeloggt`,
    ``,
    message,
    ``,
    `— Einfach auf diese Mail antworten, die Antwort geht an ${email}.`,
  ].join("\n");
  try {
    await sendMail(CONTACT_TO, pf ? `${topic === "brand" ? "Brand-Anfrage" : "Spot-Anfrage"}: ${extra[0]?.value || email}` : `Kontaktformular: ${name || email}`, body, { replyTo: email });
  } catch (e) {
    console.error("contact mail failed", e);
    redirect(`/kontakt?error=send${keep}`);
  }
  await track(user?.id ?? null, "contact_sent");
  redirect(`/kontakt?sent=1&email=${encodeURIComponent(email)}`);
}
