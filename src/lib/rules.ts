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
