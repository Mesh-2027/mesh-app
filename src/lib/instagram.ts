// Accepts "@name", "name" or a full instagram.com link and returns the handle without "@".
export function instagramHandle(raw: string) {
  const s = (raw || "").trim();
  const m = s.match(/instagram\.com\/([A-Za-z0-9._]+)/i);
  return (m ? m[1] : s.replace(/^@/, "")).replace(/[^A-Za-z0-9._]/g, "");
}
export const instagramUrl = (raw: string) => {
  const h = instagramHandle(raw);
  return h ? `https://www.instagram.com/${h}/` : "";
};
