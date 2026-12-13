"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { q, q1 } from "@/lib/db";
import { formImage } from "@/lib/images";

const MAX_PHOTOS = 12;
const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const back = (id: string, params: string) => `/admin/brands/${id}?${params}`;

async function brandId(form: FormData) {
  await requireAdmin();
  const id = s(form, "brand_id");
  const b = await q1<{ id: string }>("select id from brands where id = $1", [id]);
  if (!b) redirect("/admin/brands");
  return b.id;
}

function done(id: string, params: string): never {
  revalidatePath("/brands", "layout");
  redirect(back(id, params));
}

// Gallery: one photo per call (the browser shrinks it first and uploads the photos one by one).
export async function uploadBrandPhoto(form: FormData): Promise<{ ok: boolean }> {
  await requireAdmin();
  const id = s(form, "brand_id");
  const have = (await q1<{ n: number }>("select count(*)::int as n from brand_media where brand_id = $1 and kind = 'photo'", [id]))?.n ?? MAX_PHOTOS;
  if (have >= MAX_PHOTOS) return { ok: false };
  let img: string | null = null;
  try {
    img = await formImage(form.get("photo"), 1600);
  } catch (e) {
    console.error("gallery upload failed", e);
  }
  if (!img) return { ok: false };
  await q("insert into brand_media (brand_id, kind, image, position) values ($1, 'photo', $2, $3)", [id, img, have]);
  revalidatePath("/brands", "layout");
  return { ok: true };
}

export async function deleteBrandMedia(form: FormData) {
  const id = await brandId(form);
  await q("delete from brand_media where id = $1 and brand_id = $2", [s(form, "id"), id]);
  done(id, "msg=photodel#gallery");
}

// Moves a gallery photo one place up or down.
export async function moveBrandItem(form: FormData) {
  const id = await brandId(form);
  const rows = await q<{ id: string }>("select id from brand_media where brand_id = $1 and kind = 'photo' order by position, created_at", [id]);
  const i = rows.findIndex((r) => r.id === s(form, "id"));
  const j = s(form, "dir") === "up" ? i - 1 : i + 1;
  if (i >= 0 && j >= 0 && j < rows.length) [rows[i], rows[j]] = [rows[j], rows[i]];
  for (let k = 0; k < rows.length; k++) await q("update brand_media set position = $2 where id = $1", [rows[k].id, k]);
  done(id, "#gallery");
}
