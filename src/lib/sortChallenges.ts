import type { Challenge } from "./types";

export const SORTS = ["new", "az", "value"] as const;
export type ChallengeSort = (typeof SORTS)[number];

// Value used for "Höchster Wert": the admin's € value, else the first number in the voucher text.
export function voucherValue(c: Challenge): number {
  if (c.voucher_value !== null && c.voucher_value !== undefined && c.voucher_value !== "") return Number(c.voucher_value) || 0;
  const m = (c.voucher_text_de || c.voucher_text_en || "").match(/\d+(?:[.,]\d+)?/);
  return m ? Number(m[0].replace(",", ".")) : 0;
}

export function sortChallenges(list: Challenge[], sort: ChallengeSort, title: (c: Challenge) => string): Challenge[] {
  const out = [...list];
  if (sort === "az") out.sort((a, b) => title(a).localeCompare(title(b), "de", { sensitivity: "base" }));
  else if (sort === "value") out.sort((a, b) => voucherValue(b) - voucherValue(a));
  else out.sort((a, b) => new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime());
  return out;
}
