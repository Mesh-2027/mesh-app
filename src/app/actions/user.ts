"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser, track } from "@/lib/auth";
import { q } from "@/lib/db";
import { checkIn, checkinKeyOk, getChallenge, getStudioBySlug, hasVisited, hideFinishedChallenge, joinChallenge, leaveChallenge } from "@/lib/data";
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

export async function leaveAction(form: FormData) {
  const user = await requireUser();
  const id = String(form.get("challenge_id") || "");
  if (!id || form.get("confirm") !== "on") redirect(safeNext(String(form.get("back") || "/me")));
  if (await leaveChallenge(user.id, id)) await track(user.id, "challenge_left", { challenge_id: id });
  revalidatePath("/me");
  redirect("/me/challenges");
}

export async function hideFinishedAction(form: FormData) {
  const user = await requireUser();
  const id = String(form.get("challenge_id") || "");
  if (id && (await hideFinishedChallenge(user.id, id))) await track(user.id, "challenge_hidden", { challenge_id: id });
  revalidatePath("/me");
  redirect("/me/finished");
}

export async function checkinAction(form: FormData) {
  const slug = String(form.get("studio") || "");
  const key = String(form.get("k") || "");
  const k = `k=${encodeURIComponent(key)}`;
  const user = await requireUser(`/c/${slug}?${k}`);
  const studio = await getStudioBySlug(slug);
  if (!studio || !studio.active) redirect("/me");
  // Same check as the page: without the poster's secret key there is no stamp.
  if (!(await checkinKeyOk(studio.id, key))) redirect(`/c/${slug}?${k}`);
  const challengeId = String(form.get("challenge_id") || "");
  // "First time here?" is only asked on the visitor's first Circuit check-in at this studio; after that it's "no".
  const visited = await hasVisited(studio.id, user.id);
  const ft = visited ? "no" : form.get("first_time");
  const discipline = String(form.get("discipline") || "") || null;
  const forSlug = String(form.get("for") || "");
  const back = `/c/${slug}?${k}&error=pick${forSlug ? `&for=${encodeURIComponent(forSlug)}` : ""}`;
  if (!challengeId || (ft !== "yes" && ft !== "no")) redirect(back);
  if (studio.disciplines.length > 1 && !discipline) redirect(back);
  const res = await checkIn(user, studio, challengeId, ft === "yes", discipline, await getLang());
  if (!res.ok && res.reason === "useless") {
    const ch = (await getChallenge(challengeId))?.slug || "";
    redirect(`/c/${slug}?${k}&error=useless&ch=${encodeURIComponent(ch)}`);
  }
  if (!res.ok) redirect(res.reason === "already" ? `/c/${slug}?${k}&error=already` : back);
  revalidatePath("/me");
  if (res.completed) redirect(`/voucher/${res.challengeSlug}?new=1`);
  redirect(`/c/${slug}?${k}&done=${res.challengeSlug}`);
}

export async function reviewAction(form: FormData) {
  const slug = String(form.get("studio") || "");
  const user = await requireUser(`/spots/${slug}`);
  const studio = await getStudioBySlug(slug);
  if (!studio) redirect("/spots");
  const rating = parseInt(String(form.get("rating") || ""), 10);
  const body = String(form.get("body") || "").trim().slice(0, 1000);
  // Only people who checked in at this studio can review it.
  if (!(rating >= 1 && rating <= 5) || !(await hasVisited(studio.id, user.id))) redirect(`/spots/${slug}?review=error#reviews`);
  await q(
    `insert into reviews (studio_id, profile_id, rating, body) values ($1, $2, $3, $4)
     on conflict (studio_id, profile_id) do update set rating = excluded.rating, body = excluded.body, updated_at = now()`,
    [studio.id, user.id, rating, body],
  );
  await track(user.id, "review", { studio_id: studio.id, rating });
  revalidatePath(`/spots/${slug}`);
  redirect(`/spots/${slug}?review=saved#reviews`);
}
