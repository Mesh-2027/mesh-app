"use client";
import { usePathname, useRouter } from "next/navigation";

export function SortSelect({ value, label, options }: { value: string; label: string; options: { value: string; label: string }[] }) {
  const router = useRouter();
  const path = usePathname();
  return (
    <label className="flex items-center gap-2 text-sm text-neutral-600">
      {label}
      <select
        value={value}
        onChange={(e) => router.replace(`${path}?sort=${e.target.value}`, { scroll: false })}
        className="rounded-xl border border-neutral-300 bg-white px-3 py-2 font-semibold text-ink"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}
