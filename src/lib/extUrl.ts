// Links typed into admin without "https://" (e.g. "air-up.com") would be treated
// as a page of our own app. Turn them into proper external links.
export function extUrl(u?: string | null): string {
  const v = (u || "").trim();
  if (!v) return "";
  return /^https?:\/\//i.test(v) ? v : `https://${v.replace(/^\/+/, "")}`;
}
