import { listStudios } from "@/lib/data";
import { getT } from "@/lib/i18n";
import { SpotsBrowser, type BrowserSpot } from "@/components/SpotsBrowser";

export default async function SpotsPage() {
  const { t, lang } = await getT();
  const studios = await listStudios();
  const spots: BrowserSpot[] = studios.map((s) => ({
    id: s.id, slug: s.slug, name: s.name, area: s.district || s.address || "", disciplines: s.disciplines,
    lat: s.lat, lng: s.lng, hasPhoto: !!s.has_photo, hasLogo: !!s.has_logo, ratingAvg: s.rating_avg ?? null, ratingCount: s.rating_count ?? 0,
  }));
  return (
    <div>
      <h1 className="text-3xl font-extrabold">{t.spots.title}</h1>
      <p className="mt-1 mb-5 text-sm text-neutral-600">{t.spots.lead}</p>
      <SpotsBrowser
        spots={spots}
        labels={{ ...t.spots.browse, locale: lang === "de" ? "de-DE" : "en-GB", list: t.spots.list, profile: t.spots.profile, oneReview: t.spots.oneReview, reviewsCount: t.spots.reviewsCount, disc: t.disc }}
      />
    </div>
  );
}
