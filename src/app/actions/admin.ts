"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { q, q1 } from "@/lib/db";
import { uniqueSlug, slugify } from "@/lib/slug";
import { DISCIPLINES } from "@/lib/i18n";

const s = (f: FormData, k: string) => String(f.get(k) || "").trim();

export async function saveStudio(form: FormData) {
  await requireAdmin();
  const id = s(form, "id");
  const name = s(form, "name");
  if (!name) redirect(`/admin/studios/${id || "new"}?error=name`);
  const disciplines = form.getAll("disciplines").map(String).filter((d) => DISCIPLINES.includes(d));
  const vals = [name, s(form, "address"), s(form, "district"), disciplines, s(form, "website"), form.get("active") === "on"];
  if (id) {
    const slug = s(form, "slug") ? slugify(s(form, "slug")) : undefined;
    await q(
      `update studios set name=$1, address=$2, district=$3, disciplines=$4, website=$5, active=$6, slug=coalesce($8, slug) where id=$7`,
      [...vals, id, slug ? await uniqueSlug("studios", slug, id) : null],
    );
  } else {
    const slug = await uniqueSlug("studios", name);
    await q(
      `insert into studios (name, address, district, disciplines, website, active, slug) values ($1,$2,$3,$4,$5,$6,$7)`,
      [...vals, slug],
    );
  }
  revalidatePath("/", "layout");
  redirect("/admin/studios?saved=1");
}

async function readLogo(form: FormData): Promise<string | null> {
  const file = form.get("logo_file");
  if (file && typeof file === "object" && "arrayBuffer" in file && file.size > 0) {
    if (file.size > 400_000) throw new Error("Logo too large (max 400 KB)");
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
  try {
    logo = await readLogo(form);
  } catch {
    redirect(`/admin/brands/${id || "new"}?error=logo`);
  }
  const removeLogo = form.get("remove_logo") === "on";
  const show = form.get("show_on_home") === "on";
  if (id) {
    await q(
      `update brands set name=$1, website=$2, show_on_home=$3,
         logo = case when $5::boolean then null when $4::text is not null then $4 else logo end,
         about_de=$7, about_en=$8
       where id=$6`,
      [name, s(form, "website"), show, logo, removeLogo, id, s(form, "about_de"), s(form, "about_en")],
    );
  } else {
    await q(`insert into brands (name, website, show_on_home, logo, slug, about_de, about_en) values ($1,$2,$3,$4,$5,$6,$7)`, [
      name, s(form, "website"), show, logo, await uniqueSlug("brands", name), s(form, "about_de"), s(form, "about_en"),
    ]);
  }
  revalidatePath("/", "layout");
  redirect("/admin/brands?saved=1");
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
    Math.max(1, parseInt(s(form, "min_spots") || "3", 10)),
    JSON.stringify(mins), s(form, "voucher_code"), s(form, "voucher_text_de"), s(form, "voucher_text_en"),
    s(form, "shop_url"), form.get("active") === "on",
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
