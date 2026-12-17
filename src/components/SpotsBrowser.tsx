"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SpotsMap } from "@/components/SpotsMap";
import { Stars } from "@/components/Stars";

export type BrowserSpot = {
  id: string; slug: string; name: string; area: string; disciplines: string[];
  lat: number | null; lng: number | null; hasPhoto: boolean; hasLogo?: boolean; ratingAvg: number | null; ratingCount: number;
};

// Goals map to disciplines, for people who don't know yet what they want to do.
const GOALS: Record<string, string[]> = {
  relax: ["yoga", "breathwork", "soundbath", "meditation", "mobility", "pilates", "sauna", "floating", "massage"],
  strong: ["strength", "hyrox", "bouldering", "boxing", "reformer", "pilates"],
  endurance: ["running", "cycling", "hiit", "hyrox", "boxing", "swimming", "dance"],
  flexible: ["yoga", "pilates", "reformer", "barre", "mobility"],
  social: ["running", "bouldering", "dance"],
  sweat: ["hiit", "hyrox", "boxing", "cycling", "strength", "sauna", "infrared"],
  recover: ["sauna", "coldplunge", "cryo", "infrared", "floating", "massage", "compression", "stretching", "physio", "mobility", "breathwork"],
};

export type BrowserLabels = {
  goalsTitle: string; goals: Record<string, string>; discTitle: string; all: string;
  sortTitle: string; locale: string; sortName: string; sortDistance: string; noLocation: string; none: string;
  list: string; profile: string; oneReview: string; reviewsCount: string; disc: Record<string, string>;
};

function km(a: [number, number], b: [number, number]) {
  const R = 6371, r = Math.PI / 180;
  const dLat = (b[0] - a[0]) * r, dLng = (b[1] - a[1]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Emojis in front of the filter chips (Patrick, Dec 17: NeoTaste-style categories).
const GOAL_EMOJI: Record<string, string> = { relax: "🌿", strong: "💪", endurance: "🏃", flexible: "🤸", social: "👯", sweat: "🔥", recover: "🛁" };
const DISC_EMOJI: Record<string, string> = {
  pilates: "🌀", yoga: "🧘", running: "👟", strength: "🏋️", boxing: "🥊", cycling: "🚴", bouldering: "🧗", hyrox: "⚡", barre: "🩰",
  hiit: "⏱️", dance: "💃", swimming: "🏊", reformer: "🌀", breathwork: "🌬️", soundbath: "🔔", meditation: "🧠", mobility: "🦵",
  sauna: "🧖", coldplunge: "🧊", cryo: "❄️", infrared: "🔴", floating: "🫧", massage: "💆", compression: "🦿", stretching: "🙆", physio: "🩺", other: "✨",
};
const withEmoji = (e: string | undefined, label: string) => (e ? `${e} ${label}` : label);

const chip = (on: boolean) =>
  `shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium transition ${on ? "border-burgundy bg-burgundy text-white" : "border-neutral-300 bg-white text-neutral-700"}`;

export function SpotsBrowser({ spots, labels }: { spots: BrowserSpot[]; labels: BrowserLabels }) {
  const [goal, setGoal] = useState<string | null>(null);
  const [disc, setDisc] = useState<string | null>(null);
  const [sort, setSort] = useState<"name" | "distance">("name");
  const [me, setMe] = useState<[number, number] | null>(null);
  const [locFailed, setLocFailed] = useState(false);

  const askLocation = () => {
    if (!("geolocation" in navigator)) return setLocFailed(true);
    navigator.geolocation.getCurrentPosition(
      (p) => { setMe([p.coords.latitude, p.coords.longitude]); setLocFailed(false); },
      () => setLocFailed(true),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  };
  // Location is asked once on load (the map shows it too); it never leaves the device.
  useEffect(() => {
    if (!("geolocation" in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (p) => setMe([p.coords.latitude, p.coords.longitude]),
      () => setLocFailed(true),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  }, []);

  const present = useMemo(() => {
    const set = new Set(spots.flatMap((s) => s.disciplines));
    return Object.keys(labels.disc).filter((d) => set.has(d));
  }, [spots, labels.disc]);
  const goals = Object.keys(GOALS).filter((g) => GOALS[g].some((d) => present.includes(d)));

  const shown = useMemo(() => {
    let list = spots;
    if (goal) list = list.filter((s) => s.disciplines.some((d) => GOALS[goal].includes(d)));
    if (disc) list = list.filter((s) => s.disciplines.includes(disc));
    const withDist = list.map((s) => ({ ...s, dist: me && s.lat != null && s.lng != null ? km(me, [s.lat, s.lng]) : null }));
    if (sort === "distance" && me) withDist.sort((a, b) => (a.dist ?? 1e9) - (b.dist ?? 1e9));
    return withDist;
  }, [spots, goal, disc, sort, me]);

  const pins = useMemo(
    () => shown.filter((s) => s.lat != null && s.lng != null)
      .map((s) => ({ slug: s.slug, name: s.name, lat: s.lat!, lng: s.lng!, sub: s.disciplines.map((d) => labels.disc[d] || d).join(" · ") })),
    [shown, labels.disc],
  );
  const pinKey = pins.map((p) => p.slug).join(",");
  const stablePins = useMemo(() => pins, [pinKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const fmtKm = (d: number) =>
    d < 1 ? `${Math.round(d * 1000)} m` : `${new Intl.NumberFormat(labels.locale, { maximumFractionDigits: 1 }).format(d)} km`;

  return (
    <div>
      <p className="mb-2 text-sm font-semibold">{labels.goalsTitle}</p>
      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {goals.map((g) => (
          <button key={g} type="button" className={chip(goal === g)} onClick={() => { setGoal(goal === g ? null : g); setDisc(null); }}>
            {withEmoji(GOAL_EMOJI[g], labels.goals[g])}
          </button>
        ))}
      </div>
      <p className="mb-2 text-sm font-semibold">{labels.discTitle}</p>
      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
        <button type="button" className={chip(!disc && !goal)} onClick={() => { setDisc(null); setGoal(null); }}>{withEmoji("🌈", labels.all)}</button>
        {present.map((d) => (
          <button key={d} type="button" className={chip(disc === d)} onClick={() => { setDisc(disc === d ? null : d); setGoal(null); }}>
            {withEmoji(DISC_EMOJI[d], labels.disc[d] || d)}
          </button>
        ))}
      </div>

      <SpotsMap spots={stablePins} linkLabel={labels.profile} height={340} />

      <div className="mt-8 mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">{labels.list} <span className="text-base font-medium text-neutral-400">{shown.length}</span></h2>
        <div className="flex items-center gap-1 rounded-full bg-neutral-100 p-1 text-sm font-medium">
          <span className="px-2 text-neutral-500">{labels.sortTitle}</span>
          <button type="button" className={`rounded-full px-3 py-1 ${sort === "name" ? "bg-white shadow-sm" : "text-neutral-600"}`} onClick={() => setSort("name")}>{labels.sortName}</button>
          <button
            type="button"
            className={`rounded-full px-3 py-1 ${sort === "distance" ? "bg-white shadow-sm" : "text-neutral-600"}`}
            onClick={() => { setSort("distance"); if (!me) askLocation(); }}
          >
            {labels.sortDistance}
          </button>
        </div>
      </div>
      {sort === "distance" && !me && locFailed && <p className="mb-3 text-sm text-neutral-600">{labels.noLocation}</p>}

      {shown.length === 0 ? (
        <p className="text-sm text-neutral-600">{labels.none}</p>
      ) : (
        <ul className="space-y-3">
          {shown.map((s) => (
            <li key={s.id}>
              <Link href={`/spots/${s.slug}`} className="card flex items-center gap-4">
                {s.hasLogo ? (
                  <img src={`/spots/${s.slug}/logo`} alt="" className="h-16 w-16 shrink-0 rounded-xl border border-neutral-200 bg-white object-contain p-1" />
                ) : s.hasPhoto ? (
                  <img src={`/spots/${s.slug}/photo`} alt="" className="h-16 w-16 shrink-0 rounded-xl border border-neutral-200 bg-white object-contain p-1" />
                ) : (
                  <span className="slab flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-sky text-xl font-extrabold text-burgundy">{s.name.slice(0, 1)}</span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{s.name}</span>
                  <span className="block truncate text-sm text-neutral-600">
                    {s.area}{s.dist != null && <> · {fmtKm(s.dist)}</>}
                  </span>
                  <span className="block text-xs font-medium text-burgundy">{s.disciplines.map((d) => labels.disc[d] || d).join(" · ")}</span>
                  {s.ratingCount ? (
                    <span className="mt-0.5 flex items-center gap-1 text-xs text-neutral-600">
                      <Stars value={s.ratingAvg || 0} size={12} /> {s.ratingAvg?.toFixed(1)} ({s.ratingCount === 1 ? labels.oneReview : labels.reviewsCount.replace("{n}", String(s.ratingCount))})
                    </span>
                  ) : null}
                </span>
                <span className="text-neutral-400">›</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
