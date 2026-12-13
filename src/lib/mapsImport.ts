import "server-only";
import { DISCIPLINES } from "@/lib/i18n";

// Reads a Google Maps link and fills in studio fields with free sources only:
// name + coordinates come from the link itself, address/district/website/opening hours
// from OpenStreetMap (Nominatim). No Google API key needed.
export type MapsImport = {
  name?: string; address?: string; district?: string; lat?: number; lng?: number;
  website?: string; instagram?: string; opening_hours?: string; disciplines?: string[];
  error?: string;
};

const UA = { "User-Agent": "MunichCircuitApp/1.0 (admin import)", "Accept-Language": "de" };

// Short links (maps.app.goo.gl, goo.gl/maps) redirect to the full URL.
async function expand(url: string): Promise<string> {
  let current = url;
  for (let i = 0; i < 5; i++) {
    const host = new URL(current).hostname;
    if (!/goo\.gl$|g\.co$/.test(host)) return current;
    const res = await fetch(current, { redirect: "manual", headers: UA, signal: AbortSignal.timeout(6000) });
    const next = res.headers.get("location");
    if (!next) return current;
    current = new URL(next, current).toString();
  }
  return current;
}

type Parsed = { name?: string; address?: string; district?: string; lat?: number; lng?: number };

export function parseMapsUrl(url: string): Parsed {
  const out: Parsed = {};
  const u = decodeURIComponent(url.replace(/\+/g, " "));
  const place = u.match(/\/maps\/place\/([^/@]+)/);
  if (place) out.name = place[1].trim();
  // !3d<lat>!4d<lng> is the place itself; @lat,lng is only the map centre.
  const exact = u.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  const centre = u.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  const qll = u.match(/[?&](?:q|query|ll)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
  const m = exact || qll || centre;
  if (m) { out.lat = parseFloat(m[1]); out.lng = parseFloat(m[2]); }
  if (!out.name) {
    const q = u.match(/[?&](?:q|query)=([^&]+)/);
    if (q && !/^-?\d/.test(q[1])) out.name = q[1].trim();
  }
  // Shared links often carry "Name, Street 12, 80331 München" in one piece: split name and address.
  if (out.name && out.name.includes(",")) {
    const [first, ...rest] = out.name.split(",").map((x) => x.trim()).filter(Boolean);
    out.name = first;
    if (rest.length) {
      // Google writes "80331 München-Altstadt-Lehel": city + district in one piece.
      out.address = rest
        .filter((x) => !/^(deutschland|germany)$/i.test(x))
        .map((x) => {
          const m = x.match(/^(\d{5} )?(München|Munich)-(.+)$/);
          if (!m) return x;
          out.district = m[3].trim();
          return `${m[1] || ""}München`;
        })
        .join(", ");
    }
  }
  return out;
}

// OSM opening_hours ("Mo-Fr 07:00-21:00; Sa,Su 09:00-14:00") -> one readable line per rule, German day names.
export function readableHours(osm: string): string {
  const days: Record<string, string> = { Mo: "Mo", Tu: "Di", We: "Mi", Th: "Do", Fr: "Fr", Sa: "Sa", Su: "So", PH: "Feiertage" };
  return osm
    .split(";")
    .map((r) => r.trim())
    .filter(Boolean)
    .map((r) => r.replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH)\b/g, (d) => days[d]).replace(/-/g, "–").replace(/\boff\b/, "geschlossen"))
    .join("\n");
}

const KEYWORDS: [RegExp, string][] = [
  [/reformer/i, "reformer"], [/pilates/i, "pilates"], [/yoga/i, "yoga"], [/run|lauf/i, "running"], [/boulder|kletter|climb/i, "bouldering"],
  [/box/i, "boxing"], [/hyrox/i, "hyrox"], [/cycl|spin|ride/i, "cycling"], [/barre/i, "barre"], [/hiit|bootcamp/i, "hiit"],
  [/dance|tanz/i, "dance"], [/swim|schwimm/i, "swimming"], [/breath|atem/i, "breathwork"], [/sound/i, "soundbath"],
  [/medita/i, "meditation"], [/mobility/i, "mobility"], [/gym|fitness|strength|kraft|crossfit/i, "strength"],
  [/sauna/i, "sauna"], [/cold ?plunge|eisbad|ice ?bath|kaltwasser/i, "coldplunge"], [/kryo|cryo|kältekammer/i, "cryo"],
  [/infrarot|infrared/i, "infrared"], [/float/i, "floating"], [/massage/i, "massage"], [/kompression|compression|normatec/i, "compression"],
  [/stretch/i, "stretching"], [/physio/i, "physio"],
];
const OSM_SPORT: Record<string, string> = {
  yoga: "yoga", pilates: "pilates", climbing: "bouldering", boxing: "boxing", running: "running", fitness: "strength",
  crossfit: "strength", swimming: "swimming", dance: "dance", cycling: "cycling", sauna: "sauna",
};

function guessDisciplines(text: string, sport?: string): string[] {
  const found = new Set<string>();
  for (const [re, d] of KEYWORDS) if (re.test(text)) found.add(d);
  for (const s of (sport || "").split(";")) if (OSM_SPORT[s.trim()]) found.add(OSM_SPORT[s.trim()]);
  if (found.has("reformer")) found.add("pilates");
  return [...found].filter((d) => DISCIPLINES.includes(d));
}

type NomAddr = Record<string, string | undefined>;
type NomPlace = { display_name?: string; name?: string; address?: NomAddr; extratags?: Record<string, string>; lat?: string; lon?: string };

const formatAddress = (a: NomAddr = {}) => {
  const street = [a.road || a.pedestrian || a.footway, a.house_number].filter(Boolean).join(" ");
  const city = [a.postcode, a.city || a.town || a.village || "München"].filter(Boolean).join(" ");
  return [street, city].filter(Boolean).join(", ");
};
const districtOf = (a: NomAddr = {}) => a.suburb || a.city_district || a.quarter || a.neighbourhood || "";

export async function importFromMaps(link: string): Promise<MapsImport> {
  let url: string;
  try {
    url = await expand(link.trim());
  } catch {
    return { error: "link" };
  }
  const p = parseMapsUrl(url);
  console.log("maps import:", url.slice(0, 300), JSON.stringify(p));
  if (p.lat == null && !p.name) return { error: "parse" };
  const out: MapsImport = { ...p };

  // Look the place up in OpenStreetMap: first by name near the pin (has website/hours), then plain reverse geocoding.
  try {
    if (out.lat == null && out.address) {
      const r = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=1&countrycodes=de&q=${encodeURIComponent(out.address)}`,
        { headers: UA, signal: AbortSignal.timeout(6000) },
      );
      const hit = r.ok ? ((await r.json()) as NomPlace[])[0] : undefined;
      if (hit?.lat && hit.lon) {
        out.lat = parseFloat(hit.lat); out.lng = parseFloat(hit.lon);
        out.district = out.district || districtOf(hit.address);
      }
    }
    if (p.name && out.lat != null && out.lng != null) {
      const d = 0.003; // ~300 m around the pin, so a same-named place elsewhere is never picked
      const box = `&viewbox=${out.lng - d},${out.lat + d},${out.lng + d},${out.lat - d}&bounded=1`;
      const r = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&extratags=1&limit=1&countrycodes=de&q=${encodeURIComponent(p.name)}${box}`,
        { headers: UA, signal: AbortSignal.timeout(6000) },
      );
      const hit = r.ok ? ((await r.json()) as NomPlace[])[0] : undefined;
      if (hit) {
        const x = hit.extratags || {};
        out.address = out.address || formatAddress(hit.address);
        out.district = out.district || districtOf(hit.address);
        out.website = x.website || x["contact:website"] || undefined;
        out.instagram = (x["contact:instagram"] || "").replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/[/@]/g, "") || undefined;
        out.opening_hours = x.opening_hours ? readableHours(x.opening_hours) : undefined;
        out.disciplines = guessDisciplines(`${p.name} ${hit.name || ""}`, x.sport);
      }
    }
    if (!out.address && out.lat != null && out.lng != null) {
      const r = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=18&lat=${out.lat}&lon=${out.lng}`,
        { headers: UA, signal: AbortSignal.timeout(6000) },
      );
      const hit = r.ok ? ((await r.json()) as NomPlace) : undefined;
      if (hit?.address) { out.address = formatAddress(hit.address); out.district = districtOf(hit.address); }
    }
  } catch {
    /* OSM lookup is a bonus; name + pin from the link are still useful */
  }
  if (!out.disciplines?.length && p.name) out.disciplines = guessDisciplines(p.name);
  console.log("maps import result:", JSON.stringify(out));
  return out;
}
