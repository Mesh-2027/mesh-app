import type { Challenge } from "./types";

export const SORTS = ["new", "az"] as const;
export type ChallengeSort = (typeof SORTS)[number];

export function sortChallenges(list: Challenge[], sort: ChallengeSort, title: (c: Challenge) => string): Challenge[] {
  const out = [...list];
  if (sort === "az") out.sort((a, b) => title(a).localeCompare(title(b), "de", { sensitivity: "base" }));
  else out.sort((a, b) => new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime());
  return out;
}
