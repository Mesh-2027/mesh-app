import Link from "next/link";

// Simple search box for admin lists (GET ?q=…), works without JavaScript.
export function AdminSearch({ value, placeholder, base }: { value: string; placeholder: string; base: string }) {
  return (
    <form method="get" action={base} className="mb-4 flex gap-2">
      <input type="search" name="q" defaultValue={value} placeholder={placeholder} className="input flex-1" />
      <button className="btn btn-sm shrink-0">Suchen</button>
      {value && <Link href={base} className="btn-outline btn-sm shrink-0">Zurücksetzen</Link>}
    </form>
  );
}

export const matches = (q: string, ...fields: (string | null | undefined)[]) => {
  const needle = q.trim().toLowerCase();
  return !needle || fields.some((f) => (f || "").toLowerCase().includes(needle));
};
