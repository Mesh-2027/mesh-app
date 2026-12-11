import "server-only";
import { listChallenges, listCheckins, listEnrollments } from "./data";
import { evaluate } from "./rules";

export async function userOverview(profileId: string) {
  const [challenges, enrollments, checkins] = await Promise.all([
    listChallenges(false),
    listEnrollments(profileId),
    listCheckins(profileId),
  ]);
  const joined = enrollments
    .map((e) => {
      const c = challenges.find((x) => x.id === e.challenge_id);
      if (!c) return null;
      const stamps = checkins.filter((k) => k.challenge_id === c.id).reverse(); // oldest first
      return { challenge: c, enrollment: e, stamps, progress: evaluate(c, stamps.map((s) => ({ studio_id: s.studio_id, disciplines: s.disciplines }))) };
    })
    .filter((x): x is NonNullable<typeof x> => !!x);
  const joinedIds = new Set(enrollments.map((e) => e.challenge_id));
  const open = challenges.filter((c) => c.active && !joinedIds.has(c.id));
  return { joined, open, checkins, challenges };
}
