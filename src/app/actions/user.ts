"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { checkIn, getChallenge, getStudioBySlug, joinChallenge } from "@/lib/data";
import { getLang } from "@/lib/i18n";
import { safeNext } from "@/lib/url";

export async function joinAction(form: FormData) {
  const user = await requireUser();
  const id = String(form.get("challenge_id") || "");
  const ch = await getChallenge(id);
  if (ch && ch.active) await joinChallenge(user.id, ch.id);
  revalidatePath("/me");
  redirect(safeNext(String(form.get("back") || "/me")));
}

export async function checkinAction(form: FormData) {
  const slug = String(form.get("studio") || "");
  const user = await requireUser(`/c/${slug}`);
  const studio = await getStudioBySlug(slug);
  if (!studio || !studio.active) redirect("/me");
  const challengeId = String(form.get("challenge_id") || "");
  const ft = form.get("first_time");
  if (!challengeId || (ft !== "yes" && ft !== "no")) redirect(`/c/${slug}?error=pick`);
  const res = await checkIn(user, studio, challengeId, ft === "yes", await getLang());
  if (!res.ok) redirect(`/c/${slug}?error=${res.reason}`);
  revalidatePath("/me");
  if (res.completed) redirect(`/voucher/${res.challengeSlug}?new=1`);
  redirect(`/c/${slug}?done=${res.challengeSlug}`);
}
