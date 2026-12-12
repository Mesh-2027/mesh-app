// Text wordmark, matching the pitch deck ("THE MUNICH CIRCUIT" in burgundy caps + Roboto Slab).
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex flex-col leading-none">
      <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-burgundy">The</span>
      <span className={`slab text-lg font-extrabold uppercase tracking-wide ${light ? "text-white" : "text-ink"}`}>
        Munich <span className="text-burgundy">Circuit</span>
      </span>
    </span>
  );
}
