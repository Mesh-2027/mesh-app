import Link from "next/link";

// Simple search box for admin lists (GET ?q=…), works without JavaScript.
export function AdminSearch({ value, placeholder, base, suggestions = [] }: { value: string; placeholder: string; base: string; suggestions?: string[] }) {
  const listId = `suggest-${base.replace(/\W/g, "")}`;
  const options = [...new Set(suggestions.filter(Boolean))].sort((a, b) => a.localeCompare(b, "de"));
  return (
    <form method="get" action={base} className="mb-4 flex gap-2">
      <input type="search" name="q" defaultValue={value} placeholder={placeholder} className="input flex-1" list={listId} autoComplete="off" />
      <datalist id={listId}>
        {options.map((o) => <option key={o} value={o} />)}
      </datalist>
      <button className="btn btn-sm shrink-0">Suchen</button>
      {value && <Link href={base} className="btn-outline btn-sm shrink-0">Zurücksetzen</Link>}
    </form>
  );
}

export const matches = (q: string, ...fields: (string | null | undefined)[]) => {
  const needle = q.trim().toLowerCase();
  return !needle || fields.some((f) => (f || "").toLowerCase().includes(needle));
};
