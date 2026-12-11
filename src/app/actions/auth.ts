"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { q1 } from "@/lib/db";
import { createLoginToken, track } from "@/lib/auth";
import { getT, fill } from "@/lib/i18n";
import { sendMail, mailConfigured } from "@/lib/mail";
import { baseUrl, safeNext } from "@/lib/url";

export type FormState = { error?: string; values?: Record<string, string> };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function sendLink(profileId: string, email: string, firstName: string, next: string): Promise<never> {
  const { t } = await getT();
  const token = await createLoginToken(profileId, next);
  const link = `${await baseUrl()}/auth/verify?token=${token}`;
  await sendMail(email, t.auth.mailSubject, fill(t.auth.mailBody, { name: firstName, link }));
  const c = await cookies();
  // In local mode (no SMTP), show the link on the "check your email" page.
  if (!mailConfigured) c.set("mc_devlink", link, { maxAge: 600, path: "/", httpOnly: true });
  redirect("/check-email");
}

export async function signup(_: FormState, form: FormData): Promise<FormState> {
  const { t, lang } = await getT();
  const v = Object.fromEntries(
    ["first_name", "last_name", "email", "age_range", "gender", "next"].map((k) => [k, String(form.get(k) || "").trim()]),
  );
  v.email = v.email.toLowerCase();
  if (!v.first_name || !v.last_name || !v.email || !v.age_range || !v.gender) return { error: t.auth.errors.required, values: v };
  if (!EMAIL_RE.test(v.email)) return { error: t.auth.errors.email, values: v };
  if (form.get("consent") !== "on") return { error: t.auth.errors.consent, values: v };

  const next = safeNext(v.next);
  const existing = await q1<{ id: string; first_name: string }>("select id, first_name from profiles where email = $1", [v.email]);
  if (existing) return sendLink(existing.id, v.email, existing.first_name, next);

  const ref = (await cookies()).get("mc_ref")?.value || null;
  const created = await q1<{ id: string }>(
    `insert into profiles (email, first_name, last_name, age_range, gender, consent_at, ref, lang)
     values ($1, $2, $3, $4, $5, now(), $6, $7)
     on conflict (email) do update set email = excluded.email returning id`,
    [v.email, v.first_name, v.last_name, v.age_range, v.gender, ref, lang],
  );
  await track(created!.id, "signup", { ref });
  return sendLink(created!.id, v.email, v.first_name, next);
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const { t } = await getT();
  const email = String(form.get("email") || "").trim().toLowerCase();
  const next = safeNext(String(form.get("next") || ""));
  if (!EMAIL_RE.test(email)) return { error: t.auth.errors.email, values: { email } };
  const p = await q1<{ id: string; first_name: string }>("select id, first_name from profiles where email = $1", [email]);
  if (!p) return { error: t.auth.unknownEmail, values: { email } };
  return sendLink(p.id, email, p.first_name, next);
}
