"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { currentUser, track } from "@/lib/auth";
import { q, q1 } from "@/lib/db";
import { CONTACT_TO } from "@/lib/legal";
import { sendMail } from "@/lib/mail";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function contactAction(form: FormData) {
  // Honeypot: real people never fill this hidden field, bots usually do.
  if (String(form.get("website") || "")) redirect("/kontakt?sent=1");

  const name = String(form.get("name") || "").trim().slice(0, 120);
  const email = String(form.get("email") || "").trim().slice(0, 200);
  let message = String(form.get("message") || "").trim().slice(0, 5000);
  const isBrand = form.get("topic") === "brand";
  const field = (k: string, max = 300) => String(form.get(k) || "").trim().slice(0, max);
  const brand = { brand: field("brand", 120), url: field("url"), instagram: field("instagram", 120), category: field("category", 60), munich: field("munich", 30), role: field("role", 120) };
  // Keep what they typed when the form comes back with an error.
  const keepParams = new URLSearchParams({ email, name, ...(isBrand ? { topic: "brand", ...brand, message } : {}) });
  const keep = `&${keepParams.toString()}`;
  if (!EMAIL_RE.test(email)) redirect(`/kontakt?error=email${keep}`);
  if (isBrand) {
    if (!brand.brand || !brand.url) redirect(`/kontakt?error=brand${keep}`);
    message = [
      `Brand-Anfrage`,
      `Brand: ${brand.brand}`,
      `Website: ${brand.url}`,
      brand.instagram ? `Instagram: ${brand.instagram}` : null,
      brand.category ? `Kategorie: ${brand.category}` : null,
      brand.munich ? `Schon in München aktiv: ${brand.munich}` : null,
      brand.role ? `Rolle: ${brand.role}` : null,
      ``,
      message ? `Ziel: ${message}` : `Ziel: (nicht angegeben)`,
    ].filter((l) => l !== null).join("\n");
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
    await sendMail(CONTACT_TO, isBrand ? `Brand-Anfrage: ${brand.brand}` : `Kontaktformular: ${name || email}`, body, { replyTo: email });
  } catch (e) {
    console.error("contact mail failed", e);
    redirect(`/kontakt?error=send${keep}`);
  }
  await track(user?.id ?? null, "contact_sent");
  redirect(`/kontakt?sent=1&email=${encodeURIComponent(email)}`);
}
