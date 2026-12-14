import type { Challenge } from "./types";

export type StampLike = { studio_id: string; disciplines?: string[] };

export type Progress = {
  stamps: number;
  required: number;
  spots: number;
  minSpots: number;
  disciplines: { tag: string; have: number; need: number }[];
  complete: boolean;
};

// Completion rule: N stamps, at least M different spots, plus discipline minimums.
// A stamp counts toward a discipline minimum if the studio carries that tag.
export function evaluate(challenge: Pick<Challenge, "stamps_required" | "min_spots" | "discipline_minimums">, stamps: StampLike[]): Progress {
  const spots = new Set(stamps.map((s) => s.studio_id)).size;
  const disciplines = Object.entries(challenge.discipline_minimums || {})
    .filter(([, need]) => Number(need) > 0)
    .map(([tag, need]) => ({
      tag,
      need: Number(need),
      have: stamps.filter((s) => (s.disciplines || []).includes(tag)).length,
    }));
  const complete =
    stamps.length >= challenge.stamps_required &&
    spots >= challenge.min_spots &&
    disciplines.every((d) => d.have >= d.need);
  return {
    stamps: stamps.length,
    required: challenge.stamps_required,
    spots,
    minSpots: challenge.min_spots,
    disciplines,
    complete,
  };
}

export type StampCheck =
  | { helps: true }
  | { helps: false; reason: "spots"; missingSpots: number; left: number }
  | { helps: false; reason: "disc"; tag: string; missing: number; left: number }
  | { helps: false; reason: "full"; left: 0 };

// Would one more stamp (at this studio, for these disciplines) still let the challenge be finished?
// A stamp is refused when, after it, the free stamps left can no longer cover the missing spots or the
// missing discipline minimums (e.g. 5× the same studio, but 3 different spots needed).
export function checkStamp(
  challenge: Pick<Challenge, "stamps_required" | "min_spots" | "discipline_minimums">,
  stamps: StampLike[],
  next: StampLike,
): StampCheck {
  const after = evaluate(challenge, [...stamps, next]);
  if (after.complete) return { helps: true };
  const left = Math.max(0, challenge.stamps_required - after.stamps);
  if (after.stamps > challenge.stamps_required) return { helps: false, reason: "full", left: 0 };
  const missingSpots = Math.max(0, after.minSpots - after.spots);
  if (missingSpots > left) return { helps: false, reason: "spots", missingSpots, left };
  for (const d of after.disciplines) {
    const missing = Math.max(0, d.need - d.have);
    if (missing > left) return { helps: false, reason: "disc", tag: d.tag, missing, left };
  }
  return { helps: true };
}

// For the picker, before the visitor says which class they took: the stamp counts if any of the studio's classes would.
export function checkStampAny(
  challenge: Pick<Challenge, "stamps_required" | "min_spots" | "discipline_minimums">,
  stamps: StampLike[],
  studioId: string,
  studioDisciplines: string[],
): StampCheck {
  const options = studioDisciplines.length > 1 ? studioDisciplines.map((d) => [d]) : [studioDisciplines];
  let first: StampCheck | null = null;
  for (const disciplines of options) {
    const r = checkStamp(challenge, stamps, { studio_id: studioId, disciplines });
    if (r.helps) return r;
    first ??= r;
  }
  return first ?? { helps: true };
}
