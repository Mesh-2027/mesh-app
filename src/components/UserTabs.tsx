import Link from "next/link";

export function UserTabs({ active, labels, counts }: {
  active: "cards" | "challenges" | "finished";
  labels: { cards: string; challenges: string; finished: string };
  counts?: Partial<Record<"cards" | "challenges" | "finished", number>>;
}) {
  const tabs = [
    ["challenges", "/me/challenges"],
    ["cards", "/me"],
    ["finished", "/me/finished"],
  ] as const;
  return (
    <nav className="ui-tabs mb-6 grid grid-cols-3 gap-1 rounded-2xl bg-neutral-100 p-1 text-sm font-semibold">
      {tabs.map(([key, href]) => (
        <Link
          key={key}
          href={href}
          className={`ui-tab flex items-center justify-center rounded-xl px-2 py-2 text-center leading-tight transition ${active === key ? "is-active bg-white text-burgundy shadow-sm" : "text-neutral-600"}`}
        >
          {labels[key]}
          {counts?.[key] ? <span className="ml-1 text-xs text-neutral-400">{counts[key]}</span> : null}
        </Link>
      ))}
    </nav>
  );
}
