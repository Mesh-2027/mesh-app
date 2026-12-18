import { listBrands, listChallenges, listStudios } from "./data";

// Brands with a live challenge and all spots, for the logo rows on the partner pages.
export async function partnerLogos() {
  const [studios, brands, challenges] = await Promise.all([listStudios(), listBrands(), listChallenges()]);
  const live = new Set(challenges.map((c) => c.brand_id));
  return { studios, brands: brands.filter((b) => b.active && live.has(b.id)) };
}
