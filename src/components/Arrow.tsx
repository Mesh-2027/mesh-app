// Slim chevron used instead of the text arrows (→ / ←); inherits the text colour.
export function Arrow({ dir = "right", className = "" }: { dir?: "left" | "right"; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 align-[-0.125em] ${className}`}>
      <path d={dir === "right" ? "M6 3.5 10.5 8 6 12.5" : "M10 3.5 5.5 8 10 12.5"} />
    </svg>
  );
}
