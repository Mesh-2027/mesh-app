// Demo data for the start page drafts (/preview/start). Fictional spots and brands, not from the database.
export type DemoSpot = {
  slug: string; name: string; short: string; district: string; disc: string; icon: string;
  color: string; offer: string; lat: number; lng: number;
};

export const SPOTS: DemoSpot[] = [
  { slug: "nordlicht", name: "Nordlicht Pilates", short: "NP", district: "Schwabing", disc: "Reformer Pilates", icon: "🧘‍♀️", color: "#a3243b", offer: "Erste Stunde 15 € · Wellpass", lat: 48.1606, lng: 11.5836 },
  { slug: "isar-run", name: "Isar Run Club", short: "IR", district: "Lehel", disc: "Laufen", icon: "🏃", color: "#2f5d8a", offer: "Kostenlos, Mi 19 Uhr", lat: 48.1452, lng: 11.5891 },
  { slug: "kraftwerk", name: "Kraftwerk Boulder", short: "KB", district: "Haidhausen", disc: "Bouldern", icon: "🧗", color: "#1f6f5c", offer: "Schnuppertag 12 € inkl. Schuhe", lat: 48.1301, lng: 11.5952 },
  { slug: "glockenyoga", name: "Glockenbach Yoga Loft", short: "GY", district: "Glockenbach", disc: "Yoga", icon: "🕉️", color: "#6b2a5c", offer: "Erste Stunde 10 € · USC", lat: 48.1311, lng: 11.5702 },
  { slug: "spin-house", name: "Spin House", short: "SH", district: "Maxvorstadt", disc: "Cycling", icon: "🚴", color: "#1d1d20", offer: "Erste Ride 14 € · Wellpass", lat: 48.1503, lng: 11.5689 },
  { slug: "eisbach-sauna", name: "Eisbach Sauna & Cold", short: "ES", district: "Lehel", disc: "Sauna · Eisbad", icon: "🧊", color: "#3e7fa8", offer: "Recovery-Session 18 €", lat: 48.1418, lng: 11.5868 },
  { slug: "boxwerk", name: "Boxwerk Haidhausen", short: "BW", district: "Haidhausen", disc: "Boxen", icon: "🥊", color: "#b4552d", offer: "Probetraining gratis", lat: 48.1335, lng: 11.6012 },
  { slug: "barre-atelier", name: "Barre Atelier", short: "BA", district: "Schwabing", disc: "Barre", icon: "🩰", color: "#c0607a", offer: "Erste Stunde 15 €", lat: 48.1571, lng: 11.5782 },
];

export type DemoChallenge = { brand: string; short: string; title: string; reward: string; color: string; hex: string; target: string; about: string; rule: string };

export const CHALLENGES: DemoChallenge[] = [
  { brand: "Fresh Drop", short: "FD", title: "Hydration Challenge", reward: "20 % auf deine Bestellung", color: "bg-burgundy", hex: "#a3243b", target: "Für alle, die viel schwitzen", about: "Natürliche Erfrischung für aktive Menschen.", rule: "6 Stempel · 3 Spots · 1x Laufen" },
  { brand: "Oat Club", short: "OC", title: "Fuel Challenge", reward: "Snack-Box gratis", color: "bg-ink", hex: "#1d1d20", target: "Für Kraft & Ausdauer", about: "Ehrliche Snacks aus Hafer, ohne Zuckerzusatz.", rule: "6 Stempel · 3 Spots · 1x Kraft" },
  { brand: "Calm Socks", short: "CS", title: "Studio Hopper", reward: "2 Paar Grip-Socks", color: "bg-[#2f5d8a]", hex: "#2f5d8a", target: "Für Pilates & Yoga", about: "Grip-Socks fürs Studio, made in Portugal.", rule: "6 Stempel · 3 Spots · 2x Pilates/Yoga" },
];

export const RULES = { required: 6, minSpots: 3 };
