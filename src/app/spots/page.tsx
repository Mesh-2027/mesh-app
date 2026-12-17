import { Arrow } from "@/components/Arrow";
import { listStudios } from "@/lib/data";
import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { SpotsBrowser, type BrowserSpot } from "@/components/SpotsBrowser";

export default async function SpotsPage() {
  const { t, lang } = await getT();
  const [studios, user] = await Promise.all([listStudios(), currentUser()]);
  const spots: BrowserSpot[] = studios.map((s) => ({
    id: s.id, slug: s.slug, name: s.name, area: s.district || s.address || "", disciplines: s.disciplines,
    lat: s.lat, lng: s.lng, hasPhoto: !!s.has_photo, hasLogo: !!s.has_logo, ratingAvg: s.rating_avg ?? null, ratingCount: s.rating_count ?? 0,
  }));
  return (
    <div>
      <Link href={user ? "/me" : "/"} className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-burgundy/10 px-3.5 py-1.5 text-sm font-semibold text-burgundy hover:bg-burgundy/15">
        <Arrow dir="left" /> {t.spots.backToChallenges}
      </Link>
      <h1 className="text-3xl font-extrabold">{t.spots.title}</h1>
      <p className="mt-1 mb-5 text-sm text-neutral-600">{t.spots.lead}</p>
      <SpotsBrowser
        spots={spots}
        labels={{ ...t.spots.browse, locale: lang === "de" ? "de-DE" : "en-GB", list: t.spots.list, profile: t.spots.profile, oneReview: t.spots.oneReview, reviewsCount: t.spots.reviewsCount, disc: t.disc }}
      />
    </div>
  );
}
