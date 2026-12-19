import type { Progress } from "@/lib/rules";
import { StampMark, type StampInfo } from "./StampMark";

type Stamp = StampInfo;

export function StampCard({
  progress, stamps, labels,
}: {
  progress: Progress;
  stamps: Stamp[];
  labels: { stamps: string; spots: string; disc: Record<string, string> };
}) {
  const slots = Math.max(progress.required, stamps.length);
  return (
    <div>
      <div className="grid grid-cols-6 gap-2">
        {Array.from({ length: slots }).map((_, i) => {
          const s = stamps[i];
          if (s) return <StampMark key={i} stamp={s} className="bg-burgundy text-white ring-2 ring-burgundy" />;
          return (
            <div
              key={i}
              className="flex aspect-square items-center justify-center rounded-full border-2 border-dashed border-neutral-300 text-sm font-bold text-neutral-400"
            >
              {i + 1}
            </div>
          );
        })}
      </div>
      <ul className="mt-3 flex flex-wrap gap-2 text-xs">
        <Req ok={progress.stamps >= progress.required}>
          {Math.min(progress.stamps, progress.required)}/{progress.required} {labels.stamps}
        </Req>
        {progress.minSpots > 1 && (
          <Req ok={progress.spots >= progress.minSpots}>
            {Math.min(progress.spots, progress.minSpots)}/{progress.minSpots} {labels.spots}
          </Req>
        )}
        {progress.disciplines.map((d) => (
          <Req key={d.tag} ok={d.have >= d.need}>
            {Math.min(d.have, d.need)}/{d.need} {labels.disc[d.tag] || d.tag}
          </Req>
        ))}
      </ul>
    </div>
  );
}

function Req({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className={`rounded-full px-2.5 py-1 font-medium ${ok ? "bg-sky text-ink" : "bg-neutral-100 text-neutral-600"}`}>
      {ok ? "✓ " : ""}
      {children}
    </li>
  );
}
