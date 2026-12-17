import { Arrow } from "@/components/Arrow";
import Link from "next/link";
import { notFound } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { getStudioBySlug, hasVisited, listReviews, myReview } from "@/lib/data";
import { fill, getT, loc } from "@/lib/i18n";
import { mapsUrl } from "@/lib/url";
import { Stars } from "@/components/Stars";
import { SpotsMap } from "@/components/SpotsMap";
import { reviewAction } from "@/app/actions/user";
import { extUrl } from "@/lib/extUrl";

export default async function SpotProfile({ params, searchParams }: PageProps<"/spots/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const { t, lang } = await getT();
  const s = await getStudioBySlug(slug);
  if (!s || !s.active) notFound();
  const [user, reviews] = await Promise.all([currentUser(), listReviews(s.id)]);
  const visited = user ? await hasVisited(s.id, user.id) : false;
  const mine = user ? await myReview(s.id, user.id) : undefined;
  const fmt = new Intl.DateTimeFormat(lang === "de" ? "de-DE" : "en-GB", { month: "long", year: "numeric" });
  const offer = loc(s, "offer", lang);
  const about = loc(s, "description", lang);

  return (
    <div className="space-y-6">
      <Link href="/spots" className="inline-flex items-center gap-1.5 rounded-full bg-burgundy/10 px-3.5 py-1.5 text-sm font-semibold text-burgundy hover:bg-burgundy/15"><Arrow dir="left" /> {t.spots.back}</Link>
      <div className="overflow-hidden rounded-3xl bg-sky">
        {s.has_photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/spots/${s.slug}/photo`} alt={s.name} className="h-52 w-full object-cover" />
        )}
        <div className="p-5">
          <div className="flex items-center gap-4">
            {s.has_logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`/spots/${s.slug}/logo`} alt="" className={`h-16 w-16 shrink-0 rounded-2xl bg-white object-contain p-1.5 shadow ${s.has_photo ? "-mt-12" : ""}`} />
            )}
            <div className="min-w-0">
              <p className="kicker">{s.district}</p>
              <h1 className="mt-1 text-3xl font-extrabold">{s.name}</h1>
            </div>
          </div>
          {s.rating_count ? (
            <p className="mt-1 flex items-center gap-2 text-sm">
              <span className="font-bold">{s.rating_avg?.toFixed(1)}</span> <Stars value={s.rating_avg || 0} />
              <a href="#reviews" className="underline">{s.rating_count === 1 ? t.spots.oneReview : fill(t.spots.reviewsCount, { n: String(s.rating_count) })}</a>
            </p>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={mapsUrl(s.address || s.name)} target="_blank" rel="noopener" className="btn btn-sm">📍 {t.spots.route}</a>
            {s.website && <a href={extUrl(s.website)} target="_blank" rel="noopener" className="btn-outline btn-sm">{t.spots.website}</a>}
            {s.instagram && <a href={`https://instagram.com/${s.instagram}`} target="_blank" rel="noopener" className="btn-outline btn-sm">Instagram</a>}
          </div>
        </div>
      </div>

      {offer && (
        <section className="card border-burgundy">
          <h2 className="text-sm font-bold uppercase tracking-wide text-burgundy">{t.spots.offer}</h2>
          <p className="mt-1 text-lg font-semibold">{offer}</p>
        </section>
      )}

      <section className="card">
        <h2 className="mb-2 font-bold">{t.spots.disciplines}</h2>
        <div className="flex flex-wrap gap-2">
          {s.disciplines.map((d) => <span key={d} className="rounded-full bg-sky-light px-3 py-1 text-sm font-medium">{t.disc[d] || d}</span>)}
        </div>
        {about && (
          <>
            <h2 className="mt-5 mb-2 font-bold">{t.spots.about}</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed">{about}</p>
          </>
        )}
        {s.opening_hours && (
          <>
            <h2 className="mt-5 mb-2 font-bold">{t.spots.hours}</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed">{s.opening_hours}</p>
          </>
        )}
        <p className="mt-5 text-sm text-neutral-600">{s.address}</p>
        {s.lat != null && s.lng != null && (
          <div className="mt-3">
            <SpotsMap spots={[{ slug: s.slug, name: s.name, lat: s.lat, lng: s.lng, sub: s.address }]} linkLabel={t.spots.profile} height={200} />
          </div>
        )}
      </section>

      <section id="reviews" className="card scroll-mt-20">
        <h2 className="mb-3 font-bold">{t.spots.reviews}</h2>
        {sp.review === "saved" && <p className="mb-3 rounded-lg bg-green-50 p-3 text-sm text-green-800">{t.spots.saved}</p>}
        {sp.review === "error" && <p className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{t.spots.error}</p>}

        {user && visited ? (
          <form action={reviewAction} className="mb-6 rounded-xl bg-paper p-4">
            <input type="hidden" name="studio" value={s.slug} />
            <p className="mb-2 text-sm font-bold">{mine ? t.spots.yourReview : t.spots.writeReview}</p>
            <div className="mb-3 flex flex-row-reverse justify-end gap-1">
              {[5, 4, 3, 2, 1].map((n) => (
                <label key={n} className="peer cursor-pointer text-3xl text-neutral-300 has-[:checked]:text-burgundy peer-has-[:checked]:text-burgundy hover:text-burgundy peer-hover:text-burgundy">
                  <input type="radio" name="rating" value={n} defaultChecked={mine?.rating === n} className="sr-only" required />
                  ★
                </label>
              ))}
            </div>
            <textarea name="body" rows={3} maxLength={1000} defaultValue={mine?.body} placeholder={t.spots.bodyPlaceholder} className="input text-sm" />
            <button className="btn btn-sm mt-3">{t.spots.submit}</button>
          </form>
        ) : (
          <p className="mb-5 rounded-xl bg-paper p-3 text-sm text-neutral-600">
            {user ? t.spots.onlyVisitors : <Link href={`/login?next=/spots/${s.slug}`} className="underline">{t.spots.loginToReview}</Link>}
          </p>
        )}

        {reviews.length === 0 ? (
          <p className="text-sm text-neutral-600">{t.spots.noReviews}</p>
        ) : (
          <ul className="space-y-4">
            {reviews.map((r) => (
              <li key={r.id} className="border-b border-neutral-100 pb-4 last:border-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{r.author}</span>
                  <span className="text-xs text-neutral-500">{fmt.format(new Date(r.created_at))}</span>
                </div>
                <Stars value={r.rating} size={14} />
                {r.body && <p className="mt-1 whitespace-pre-line text-sm">{r.body}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
