import "server-only";
import { q1 } from "./db";

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "item";
}

export async function uniqueSlug(table: "studios" | "brands" | "challenges", base: string, exceptId?: string) {
  const root = slugify(base);
  for (let i = 1; i < 100; i++) {
    const slug = i === 1 ? root : `${root}-${i}`;
    const row = await q1<{ id: string }>(`select id from ${table} where slug = $1`, [slug]);
    if (!row || row.id === exceptId) return slug;
  }
  return `${root}-${Date.now()}`;
}
