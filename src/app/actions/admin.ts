"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { q, q1 } from "@/lib/db";
import { geocode } from "@/lib/geocode";
import { uniqueSlug, slugify } from "@/lib/slug";
import { BRAND_TAGS, DISCIPLINES } from "@/lib/i18n";
import { importFromMaps, type MapsImport } from "@/lib/mapsImport";
import { extUrl } from "@/lib/extUrl";
import { formImage } from "@/lib/images";
import { instagramHandle } from "@/lib/instagram";

// Admin: paste a Google Maps link, get the studio fields back to fill the form.
export async function mapsImportAction(link: string): Promise<MapsImport> {
  await requireAdmin();
  if (!/^https?:\/\//.test(link.trim())) return { error: "link" };
  return importFromMaps(link);
}

// Admin: delete a studio or brand. Members' stamps must survive, so once a studio has check-ins
// (or a brand has members in its challenges) it is only hidden: deleted_at set, switched off,
// gone from admin and the app, but stamps, progress and vouchers stay. Unused entries are removed for good.
export async function deleteStudio(form: FormData) {
  await requireAdmin();
  const id = s(form, "id");
  if (form.get("confirm") !== "on") redirect(`/admin/studios/${id}?error=confirm`);
  const used = await q1<{ n: number }>("select count(*)::int as n from checkins where studio_id = $1", [id]);
  if (used && used.n > 0) await q("update studios set deleted_at = now(), active = false where id = $1", [id]);
  else await q("delete from studios where id = $1", [id]);
  revalidatePath("/", "layout");
  redirect("/admin/studios?deleted=1");
}

export async function deleteBrand(form: FormData) {
  await requireAdmin();
  const id = s(form, "id");
  if (form.get("confirm") !== "on") redirect(`/admin/brands/${id}?error=confirm`);
  const used = await q1<{ n: number }>(
    "select count(*)::int as n from enrollments e join challenges c on c.id = e.challenge_id where c.brand_id = $1",
    [id],
  );
  if (used && used.n > 0) {
    await q("update brands set deleted_at = now(), active = false where id = $1", [id]);
    await q("update challenges set active = false where brand_id = $1", [id]);
  } else {
    await q("delete from brands where id = $1", [id]);
  }
  revalidatePath("/", "layout");
  redirect("/admin/brands?deleted=1");
}

// Admin: delete a challenge from the challenge list. Members' stamps must always survive, so a challenge
// that anyone joined or stamped is only hidden (deleted_at + inactive); an unused one is removed for good.
export async function deleteChallenge(form: FormData) {
  await requireAdmin();
  const id = s(form, "id");
  if (form.get("confirm") !== "on") redirect("/admin/challenges?error=confirm");
  const used = await q1<{ n: number }>(
    "select (select count(*) from enrollments where challenge_id = $1) + (select count(*) from checkins where challenge_id = $1) as n",
    [id],
  );
  if (used && Number(used.n) > 0) await q("update challenges set deleted_at = now(), active = false where id = $1", [id]);
  else await q("delete from challenges where id = $1", [id]);
  revalidatePath("/", "layout");
  redirect("/admin/challenges?deleted=1");
}

// Admin: switch a studio on/off (off = hidden from map/start page, no check-ins).
export async function toggleStudio(form: FormData) {
  await requireAdmin();
  await q("update studios set active = not active where id = $1", [s(form, "id")]);
  revalidatePath("/", "layout");
  redirect(s(form, "back") || "/admin/studios");
}

// Admin: switch a brand on/off. Off also switches its challenges off; on switches them back on.
export async function toggleBrand(form: FormData) {
  await requireAdmin();
  const b = await q1<{ active: boolean }>("update brands set active = not active where id = $1 returning active", [s(form, "id")]);
  if (b) await q("update challenges set active = $2 where brand_id = $1", [s(form, "id"), b.active]);
  revalidatePath("/", "layout");
  redirect(s(form, "back") || "/admin/brands");
}

const s = (f: FormData, k: string) => String(f.get(k) || "").trim();

export async function saveStudio(form: FormData) {
  await requireAdmin();
  const id = s(form, "id");
  const name = s(form, "name");
  if (!name) redirect(`/admin/studios/${id || "new"}?error=name`);
  const disciplines = form.getAll("disciplines").map(String).filter((d) => DISCIPLINES.includes(d));
  const address = s(form, "address");
  let photo: string | null;
  try {
    photo = await readImage(form, "photo_file", 700_000);
  } catch {
    redirect(`/admin/studios/${id || "new"}?error=photo`);
  }
  let logo: string | null;
  try {
    logo = await readImage(form, "logo_file", 400_000);
  } catch {
    redirect(`/admin/studios/${id || "new"}?error=logo`);
  }
  let studioId = id;
  // Map pin: typed coordinates win; otherwise look the address up when it is new or changed.
  let lat = parseFloat(s(form, "lat").replace(",", "."));
  let lng = parseFloat(s(form, "lng").replace(",", "."));
  const prev = id ? await q1<{ address: string; lat: number | null }>("select address, lat from studios where id = $1", [id]) : undefined;
  const manual = Number.isFinite(lat) && Number.isFinite(lng);
  if (!manual || (prev && prev.address !== address && prev.lat === lat)) {
    const g = await geocode(address);
    if (g) ({ lat, lng } = g);
  }
  const vals = [
    name, address, s(form, "district"), disciplines, extUrl(s(form, "website")), form.get("active") === "on",
    Number.isFinite(lat) ? lat : null, Number.isFinite(lng) ? lng : null,
    s(form, "description_de"), s(form, "description_en"), s(form, "offer_de"), s(form, "offer_en"),
    s(form, "instagram").replace(/^@/, ""), photo, form.get("remove_photo") === "on", s(form, "opening_hours"),
  ];
  if (id) {
    const slug = s(form, "slug") ? slugify(s(form, "slug")) : undefined;
    await q(
      `update studios set name=$1, address=$2, district=$3, disciplines=$4, website=$5, active=$6, lat=$7, lng=$8,
         description_de=$9, description_en=$10, offer_de=$11, offer_en=$12, instagram=$13,
         photo = case when $15::boolean then null when $14::text is not null then $14 else photo end,
         opening_hours=$16, slug=coalesce($18, slug)
       where id=$17`,
      [...vals, id, slug ? await uniqueSlug("studios", slug, id) : null],
    );
  } else {
    const slug = await uniqueSlug("studios", name);
    const row = await q1<{ id: string }>(
      `insert into studios (name, address, district, disciplines, website, active, lat, lng, description_de, description_en,
         offer_de, offer_en, instagram, photo, opening_hours, slug)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) returning id`,
      [...vals.slice(0, 14), vals[15], slug],
    );
    studioId = row?.id || "";
  }
  if (studioId && (logo || form.get("remove_logo") === "on")) {
    await q("update studios set logo = $2 where id = $1", [studioId, logo]);
  }
  revalidatePath("/", "layout");
  redirect("/admin/studios?saved=1");
}

async function readImage(form: FormData, field: string, max: number): Promise<string | null> {
  const file = form.get(field);
  if (file && typeof file === "object" && "arrayBuffer" in file && file.size > 0) {
    if (file.size > max) throw new Error("Image too large");
    const buf = Buffer.from(await file.arrayBuffer());
    return `data:${file.type || "image/png"};base64,${buf.toString("base64")}`;
  }
  return null;
}

export async function saveBrand(form: FormData) {
  await requireAdmin();
  const id = s(form, "id");
  const name = s(form, "name");
  if (!name) redirect(`/admin/brands/${id || "new"}?error=name`);
  let logo: string | null;
  let cover: string | null;
  try {
    logo = await readImage(form, "logo_file", 400_000);
  } catch {
    redirect(`/admin/brands/${id || "new"}?error=logo`);
  }
  try {
    cover = await formImage(form.get("cover_file"), 1800);
  } catch {
    redirect(`/admin/brands/${id || "new"}?error=cover`);
  }
  const removeLogo = form.get("remove_logo") === "on";
  const show = form.get("show_on_home") === "on";
  const fields = [
    name, extUrl(s(form, "website")), show, s(form, "about_de"), s(form, "about_en"),
    instagramHandle(s(form, "instagram")), s(form, "tagline_de"), s(form, "tagline_en"), form.get("show_stats") === "on",
    form.getAll("tags").map(String).filter((x) => BRAND_TAGS.includes(x)),
  ];
  let brandId = id;
  if (id) {
    await q(
      `update brands set name=$1, website=$2, show_on_home=$3, about_de=$4, about_en=$5,
         instagram=$6, tagline_de=$7, tagline_en=$8, show_stats=$9, tags=$10,
         logo = case when $12::boolean then null when $11::text is not null then $11 else logo end
       where id=$13`,
      [...fields, logo, removeLogo, id],
    );
  } else {
    const row = await q1<{ id: string }>(
      `insert into brands (name, website, show_on_home, about_de, about_en, instagram, tagline_de, tagline_en, show_stats, tags, logo, slug)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) returning id`,
      [...fields, logo, await uniqueSlug("brands", name)],
    );
    brandId = row!.id;
  }
  if (cover || form.get("remove_cover") === "on") await q("delete from brand_media where brand_id = $1 and kind = 'cover'", [brandId]);
  if (cover) await q("insert into brand_media (brand_id, kind, image) values ($1, 'cover', $2)", [brandId, cover]);
  revalidatePath("/", "layout");
  redirect(id ? `/admin/brands/${id}?saved=1` : `/admin/brands/${brandId}?saved=1`);
}

export async function saveChallenge(form: FormData) {
  await requireAdmin();
  const id = s(form, "id");
  const title = s(form, "title_de");
  const brandId = s(form, "brand_id");
  if (!title || !brandId) redirect(`/admin/challenges/${id || "new"}?error=required`);
  const mins: Record<string, number> = {};
  for (const d of DISCIPLINES) {
    const n = parseInt(s(form, `min_${d}`) || "0", 10);
    if (n > 0) mins[d] = n;
  }
  const vals = [
    brandId, title, s(form, "title_en"), s(form, "description_de"), s(form, "description_en"),
    Math.max(1, parseInt(s(form, "stamps_required") || "6", 10)),
    Math.max(1, parseInt(s(form, "min_spots") || "1", 10)),
    JSON.stringify(mins), s(form, "voucher_code"), s(form, "voucher_text_de"), s(form, "voucher_text_en"),
    extUrl(s(form, "shop_url")), form.get("active") === "on",
  ];
  let challengeId = id;
  if (id) {
    await q(
      `update challenges set brand_id=$1, title_de=$2, title_en=$3, description_de=$4, description_en=$5, stamps_required=$6,
         min_spots=$7, discipline_minimums=$8::jsonb, voucher_code=$9, voucher_text_de=$10, voucher_text_en=$11, shop_url=$12, active=$13
       where id=$14`,
      [...vals, id],
    );
  } else {
    const row = await q1<{ id: string }>(
      `insert into challenges (brand_id, title_de, title_en, description_de, description_en, stamps_required, min_spots,
         discipline_minimums, voucher_code, voucher_text_de, voucher_text_en, shop_url, active, slug)
       values ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,$11,$12,$13,$14) returning id`,
      [...vals, await uniqueSlug("challenges", title)],
    );
    challengeId = row!.id;
  }
  // Unique code list: one per line (or comma/semicolon separated). Adds new codes, keeps existing ones.
  const codes = Array.from(new Set(s(form, "unique_codes").split(/[\s,;]+/).map((c) => c.trim()).filter(Boolean)));
  for (const code of codes) {
    await q("insert into voucher_codes (challenge_id, code) values ($1, $2) on conflict do nothing", [challengeId, code]);
  }
  revalidatePath("/", "layout");
  redirect("/admin/challenges?saved=1");
}

export async function setReviewHidden(form: FormData) {
  await requireAdmin();
  await q("update reviews set hidden = $2 where id = $1", [s(form, "id"), form.get("hidden") === "true"]);
  revalidatePath("/", "layout");
  redirect("/admin/reviews");
}
