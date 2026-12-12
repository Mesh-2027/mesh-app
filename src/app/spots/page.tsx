import Link from "next/link";
import { listStudios } from "@/lib/data";
import { fill, getT } from "@/lib/i18n";
import { SpotsMap } from "@/components/SpotsMap";
import { Stars } from "@/components/Stars";

export default async function SpotsPage() {
  const { t } = await getT();
  const studios = await listStudios();
  const pins = studios
    .filter((s) => s.lat != null && s.lng != null)
    .map((s) => ({ slug: s.slug, name: s.name, lat: s.lat!, lng: s.lng!, sub: s.disciplines.map((d) => t.disc[d] || d).join(" · ") }));
  return (
    <div>
      <h1 className="text-3xl font-extrabold">{t.spots.title}</h1>
      <p className="mt-1 mb-4 text-sm text-neutral-600">{t.spots.lead}</p>
      <SpotsMap spots={pins} linkLabel={t.spots.profile} height={380} />
      <h2 className="mt-8 mb-3 text-xl font-bold">{t.spots.list}</h2>
      <ul className="space-y-3">
        {studios.map((s) => (
          <li key={s.id}>
            <Link href={`/spots/${s.slug}`} className="card flex items-center gap-4">
              {s.has_photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/spots/${s.slug}/photo`} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
              ) : (
                <span className="slab flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-sky text-xl font-extrabold text-burgundy">{s.name.slice(0, 1)}</span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{s.name}</span>
                <span className="block truncate text-sm text-neutral-600">{s.district || s.address}</span>
                <span className="block text-xs font-medium text-burgundy">{s.disciplines.map((d) => t.disc[d] || d).join(" · ")}</span>
                {s.rating_count ? (
                  <span className="mt-0.5 flex items-center gap-1 text-xs text-neutral-600">
                    <Stars value={s.rating_avg || 0} size={12} /> {s.rating_avg?.toFixed(1)} ({s.rating_count === 1 ? t.spots.oneReview : fill(t.spots.reviewsCount, { n: String(s.rating_count) })})
                  </span>
                ) : null}
              </span>
              <span className="text-neutral-400">›</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
