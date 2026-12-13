import "server-only";
import { q, q1 } from "./db";
import { evaluate } from "./rules";
import { sendMail } from "./mail";
import { dictFor, fill, loc, type Lang } from "./i18n";
import { track } from "./auth";
import type { Brand, BrandMedia, BrandProduct, Challenge, Checkin, Enrollment, Profile, Review, Studio } from "./types";
import { extUrl } from "@/lib/extUrl";

const CHALLENGE_SELECT = `select c.*, b.name as brand_name, b.logo as brand_logo, b.about_de as brand_about_de, b.about_en as brand_about_en, b.website as brand_website, b.slug as brand_slug, b.tagline_de as brand_tagline_de, b.tagline_en as brand_tagline_en, b.instagram as brand_instagram,
  (select m.id from brand_media m where m.brand_id = b.id and m.kind = 'cover' limit 1) as brand_cover_id from challenges c join brands b on b.id = c.brand_id`;

// Studio columns without the (large) photo; has_photo tells whether one exists.
const STUDIO_COLS = `s.id, s.slug, s.name, s.address, s.district, s.disciplines, s.website, s.active, s.lat, s.lng,
  s.description_de, s.description_en, s.offer_de, s.offer_en, s.instagram, s.opening_hours, (s.photo is not null) as has_photo, (s.logo is not null) as has_logo,
  (select round(avg(r.rating)::numeric, 1)::float from reviews r where r.studio_id = s.id and not r.hidden) as rating_avg,
  (select count(*)::int from reviews r where r.studio_id = s.id and not r.hidden) as rating_count`;

export const listStudios = (activeOnly = true) =>
  q<Studio & { has_photo: boolean; has_logo: boolean }>(`select ${STUDIO_COLS} from studios s where ${activeOnly ? "s.active" : "s.deleted_at is null"} order by s.name`);
export const getStudioBySlug = (slug: string) =>
  q1<Studio & { has_photo: boolean; has_logo: boolean }>(`select ${STUDIO_COLS} from studios s where s.slug = $1`, [slug]);
// Poster key check (the key is never sent to the browser except inside the poster link itself).
export async function checkinKeyOk(studioId: string, key: string | null | undefined): Promise<boolean> {
  if (!key) return false;
  const row = await q1<{ ok: boolean }>("select checkin_key = $2 as ok from studios where id = $1", [studioId, key]);
  return !!row?.ok;
}
export const studioKeys = async () =>
  new Map((await q<{ id: string; checkin_key: string }>("select id, checkin_key from studios")).map((r) => [r.id, r.checkin_key]));
export const getStudioPhoto = async (slug: string) =>
  (await q1<{ photo: string | null }>("select photo from studios where slug = $1", [slug]))?.photo ?? null;
export const getStudioLogo = async (slug: string) =>
  (await q1<{ logo: string | null }>("select logo from studios where slug = $1", [slug]))?.logo ?? null;

export const listReviews = (studioId: string) =>
  q<Review>(
    `select r.*, p.first_name || ' ' || left(p.last_name, 1) || '.' as author
     from reviews r join profiles p on p.id = r.profile_id
     where r.studio_id = $1 and not r.hidden order by r.updated_at desc`,
    [studioId],
  );
export const myReview = (studioId: string, profileId: string) =>
  q1<Review>("select * from reviews where studio_id = $1 and profile_id = $2", [studioId, profileId]);
export async function hasVisited(studioId: string, profileId: string) {
  return !!(await q1("select 1 from checkins where studio_id = $1 and profile_id = $2 limit 1", [studioId, profileId]));
}
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const getStudio = async (id: string) => (UUID.test(id) ? q1<Studio>("select * from studios where id = $1 and deleted_at is null", [id]) : undefined);

export const listBrands = () => q<Brand>("select * from brands where deleted_at is null order by name");
export const getBrand = async (id: string) => (UUID.test(id) ? q1<Brand>("select * from brands where id = $1 and deleted_at is null", [id]) : undefined);

export const getBrandBySlug = (slug: string) =>
  q1<Brand>("select * from brands where slug = $1 and deleted_at is null and active", [slug]);
export const listBrandMedia = (brandId: string) =>
  q<BrandMedia>("select id, kind, position from brand_media where brand_id = $1 order by kind, position, created_at", [brandId]);
export const getBrandMediaImage = async (slug: string, id: string) =>
  UUID.test(id)
    ? (await q1<{ image: string }>("select m.image from brand_media m join brands b on b.id = m.brand_id where b.slug = $1 and m.id = $2", [slug, id]))?.image
    : undefined;
const PRODUCT_COLS = "p.id, p.brand_id, p.name, p.price::text as price, p.currency, p.url, (p.image is not null) as has_image, p.image_url, p.source, p.available, p.position, p.refreshed_at";
export const listBrandProducts = (brandId: string, availableOnly = false) =>
  q<BrandProduct>(`select ${PRODUCT_COLS} from brand_products p where p.brand_id = $1 ${availableOnly ? "and p.available" : ""} order by p.position, p.created_at`, [brandId]);
export const getProductImage = async (slug: string, id: string) =>
  UUID.test(id)
    ? (await q1<{ image: string | null }>("select p.image from brand_products p join brands b on b.id = p.brand_id where b.slug = $1 and p.id = $2", [slug, id]))?.image
    : undefined;
export const getBrandProduct = async (brandId: string, id: string) =>
  UUID.test(id) ? q1<BrandProduct>(`select ${PRODUCT_COLS} from brand_products p where p.brand_id = $1 and p.id = $2`, [brandId, id]) : undefined;
// Public numbers on the brand profile (only shown when the admin switches them on).
export const brandStats = async (brandId: string) =>
  (await q1<{ members: number; stamps: number; spots: number }>(
    `select (select count(*)::int from enrollments e join challenges c on c.id = e.challenge_id where c.brand_id = $1) as members,
            (select count(*)::int from checkins k join challenges c on c.id = k.challenge_id where c.brand_id = $1 and k.voided_at is null) as stamps,
            (select count(*)::int from studios where active and deleted_at is null) as spots`,
    [brandId],
  ))!;
export const listBrandChallenges = (brandId: string) =>
  q<Challenge>(`${CHALLENGE_SELECT} where c.brand_id = $1 and c.active order by c.created_at desc`, [brandId]);

export const listChallenges = (activeOnly = true) =>
  q<Challenge>(`${CHALLENGE_SELECT} ${activeOnly ? "where c.active" : ""} order by c.created_at`);
export const getChallenge = async (id: string) =>
  UUID.test(id) ? q1<Challenge>(`${CHALLENGE_SELECT} where c.id = $1`, [id]) : undefined;
export const getChallengeBySlug = (slug: string) => q1<Challenge>(`${CHALLENGE_SELECT} where c.slug = $1`, [slug]);

export const listEnrollments = (profileId: string) =>
  q<Enrollment>("select * from enrollments where profile_id = $1 order by joined_at", [profileId]);

export const listCheckins = (profileId: string) =>
  q<Checkin>(
    `select k.*, s.name as studio_name, s.slug as studio_slug, (s.logo is not null) as studio_has_logo, (s.photo is not null) as studio_has_photo, case when k.discipline is not null then array[k.discipline] else s.disciplines end as disciplines
     from checkins k join studios s on s.id = k.studio_id
     where k.profile_id = $1 and k.voided_at is null order by k.created_at desc`,
    [profileId],
  );

export async function joinChallenge(profileId: string, challengeId: string) {
  const rows = await q(
    "insert into enrollments (profile_id, challenge_id) values ($1, $2) on conflict do nothing returning challenge_id",
    [profileId, challengeId],
  );
  if (rows.length) await track(profileId, "challenge_joined", { challenge_id: challengeId });
}

export async function stampedToday(profileId: string, studioId: string) {
  const r = await q1(
    "select 1 from checkins where profile_id = $1 and studio_id = $2 and day = (now() at time zone 'Europe/Berlin')::date",
    [profileId, studioId],
  );
  return !!r;
}

export type CheckinResult =
  | { ok: false; reason: "already" | "invalid" }
  | { ok: true; completed: boolean; challengeSlug: string };

export async function checkIn(
  user: Profile,
  studio: Studio,
  challengeId: string,
  firstTime: boolean | null,
  discipline: string | null,
  lang: Lang,
): Promise<CheckinResult> {
  // Studios with one discipline: that's the class. Several: the visitor picks which class they took.
  const disc = studio.disciplines.length === 1 ? studio.disciplines[0] : discipline;
  if (studio.disciplines.length > 1 && (!disc || !studio.disciplines.includes(disc))) return { ok: false, reason: "invalid" };
  const enr = await q1<Enrollment>(
    "select * from enrollments where profile_id = $1 and challenge_id = $2",
    [user.id, challengeId],
  );
  const challenge = await getChallenge(challengeId);
  if (!enr || enr.completed_at || !challenge || !challenge.active) return { ok: false, reason: "invalid" };

  const inserted = await q(
    `insert into checkins (profile_id, studio_id, challenge_id, day, first_time, discipline)
     values ($1, $2, $3, (now() at time zone 'Europe/Berlin')::date, $4, $5)
     on conflict (profile_id, studio_id, day) do nothing returning id`,
    [user.id, studio.id, challengeId, firstTime, disc || null],
  );
  if (!inserted.length) return { ok: false, reason: "already" };
  await track(user.id, "checkin", { studio_id: studio.id, challenge_id: challengeId, first_time: firstTime, discipline: disc });

  const completed = await maybeComplete(user, challenge, lang);
  return { ok: true, completed, challengeSlug: challenge.slug };
}

export async function stampsFor(profileId: string, challengeId: string) {
  return q<{ studio_id: string; disciplines: string[] }>(
    `select k.studio_id, case when k.discipline is not null then array[k.discipline] else s.disciplines end as disciplines from checkins k join studios s on s.id = k.studio_id
     where k.profile_id = $1 and k.challenge_id = $2 and k.voided_at is null`,
    [profileId, challengeId],
  );
}

async function maybeComplete(user: Profile, challenge: Challenge, lang: Lang) {
  const stamps = await stampsFor(user.id, challenge.id);
  if (!evaluate(challenge, stamps).complete) return false;

  // Unique code first (if a list was uploaded), otherwise the shared code.
  const unique = await q1<{ code: string }>(
    `update voucher_codes set assigned_to = $1, assigned_at = now()
     where id = (select id from voucher_codes where challenge_id = $2 and assigned_to is null order by id limit 1 for update skip locked)
     returning code`,
    [user.id, challenge.id],
  );
  const code = unique?.code || challenge.voucher_code;
  const done = await q(
    "update enrollments set completed_at = now(), voucher_code = $3 where profile_id = $1 and challenge_id = $2 and completed_at is null returning 1",
    [user.id, challenge.id, code],
  );
  if (!done.length) return true; // someone else completed it in parallel
  await track(user.id, "challenge_completed", { challenge_id: challenge.id });

  const t = dictFor(lang);
  try {
    await sendMail(
      user.email,
      fill(t.voucher.mailSubject, { brand: challenge.brand_name || "" }),
      fill(t.voucher.mailBody, {
        name: user.first_name,
        challenge: loc(challenge, "title", lang),
        text: loc(challenge, "voucher_text", lang),
        code,
        shop: extUrl(challenge.shop_url),
      }),
    );
  } catch (e) {
    console.error("voucher mail failed", e);
  }
  return true;
}

// ---------- Admin dashboard ----------
export async function dashboard() {
  const [totals] = await q<{ users: number; checkins: number; first_timers: number; finishers: number; today: number }>(
    `select (select count(*)::int from profiles) as users,
            (select count(*)::int from checkins) as checkins,
            (select count(*)::int from checkins where first_time) as first_timers,
            (select count(*)::int from enrollments where completed_at is not null) as finishers,
            (select count(*)::int from profiles where (created_at at time zone 'Europe/Berlin')::date = (now() at time zone 'Europe/Berlin')::date) as today`,
  );
  const perDay = await q<{ day: string; n: number }>(
    `select to_char((created_at at time zone 'Europe/Berlin')::date, 'YYYY-MM-DD') as day, count(*)::int as n
     from profiles group by 1 order by 1 desc limit 31`,
  );
  const perStudio = await q<{ name: string; slug: string; checkins: number; first_timers: number; visitors: number }>(
    `select s.name, s.slug, count(k.id)::int as checkins,
            count(k.id) filter (where k.first_time)::int as first_timers,
            count(distinct k.profile_id)::int as visitors
     from studios s left join checkins k on k.studio_id = s.id group by s.id order by checkins desc, s.name`,
  );
  const perChallenge = await q<{ title: string; brand: string; joined: number; finishers: number }>(
    `select c.title_de as title, b.name as brand, count(e.profile_id)::int as joined,
            count(e.completed_at)::int as finishers
     from challenges c join brands b on b.id = c.brand_id left join enrollments e on e.challenge_id = c.id
     group by c.id, b.name order by joined desc`,
  );
  const perRef = await q<{ ref: string; n: number }>(
    `select coalesce(nullif(ref, ''), '(direct)') as ref, count(*)::int as n from profiles group by 1 order by n desc`,
  );
  const perDiscipline = await q<{ discipline: string; n: number }>(
    `select coalesce(k.discipline, '(not asked)') as discipline, count(*)::int as n from checkins k group by 1 order by n desc`,
  );
  return { totals, perDay, perStudio, perChallenge, perRef, perDiscipline };
}

// Leaving an unfinished challenge: the enrollment goes and its stamps are voided (they stop counting and
// disappear from the user's lists, but the visit itself stays for stats and review rights).
export async function leaveChallenge(profileId: string, challengeId: string) {
  const left = await q(
    "delete from enrollments where profile_id = $1 and challenge_id = $2 and completed_at is null returning 1",
    [profileId, challengeId],
  );
  if (!left.length) return false;
  await q("update checkins set voided_at = now() where profile_id = $1 and challenge_id = $2 and voided_at is null", [profileId, challengeId]);
  return true;
}

// A finished challenge can only be removed from the wallet ("Meine Challenges"); it stays under
// "Geschaffte Challenges" with its voucher and stamps.
export async function hideFinishedChallenge(profileId: string, challengeId: string) {
  const r = await q(
    "update enrollments set hidden_at = now() where profile_id = $1 and challenge_id = $2 and completed_at is not null and hidden_at is null returning 1",
    [profileId, challengeId],
  );
  return r.length > 0;
}
