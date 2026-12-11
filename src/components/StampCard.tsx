import type { Progress } from "@/lib/rules";

type Stamp = { studio_name?: string };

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
          return (
            <div
              key={i}
              title={s?.studio_name}
              className={`flex aspect-square items-center justify-center rounded-full text-sm font-bold ${
                s ? "bg-burgundy text-white" : "border-2 border-dashed border-neutral-300 text-neutral-400"
              }`}
            >
              {s ? "✓" : i + 1}
            </div>
          );
        })}
      </div>
      <ul className="mt-3 flex flex-wrap gap-2 text-xs">
        <Req ok={progress.stamps >= progress.required}>
          {Math.min(progress.stamps, progress.required)}/{progress.required} {labels.stamps}
        </Req>
        <Req ok={progress.spots >= progress.minSpots}>
          {Math.min(progress.spots, progress.minSpots)}/{progress.minSpots} {labels.spots}
        </Req>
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
