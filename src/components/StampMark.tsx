/* eslint-disable @next/next/no-img-element */
// One collected stamp: the studio's logo, else its photo, else a two-letter abbreviation.
export type StampInfo = { studio_name?: string; studio_slug?: string; studio_has_logo?: boolean; studio_has_photo?: boolean };

export function abbr(name = "") {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return (words[0] || "?").slice(0, 2).toUpperCase();
}

export function StampMark({ stamp, className = "" }: { stamp: StampInfo; className?: string }) {
  const img = stamp.studio_slug && (stamp.studio_has_logo ? "logo" : stamp.studio_has_photo ? "photo" : null);
  if (img) {
    // The image fills the whole circle (cropped to round, like a profile picture).
    return (
      <span className={`relative flex aspect-square items-center justify-center overflow-hidden rounded-full ${className}`} title={stamp.studio_name}>
        <img src={`/spots/${stamp.studio_slug}/${img}`} alt={stamp.studio_name || ""} className="absolute inset-0 h-full w-full rounded-full bg-white object-cover" />
      </span>
    );
  }
  return (
    <span className={`flex aspect-square items-center justify-center rounded-full text-xs font-extrabold tracking-tight ${className}`} title={stamp.studio_name}>
      {abbr(stamp.studio_name)}
    </span>
  );
}
