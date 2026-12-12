import { GiftIcon } from "@/components/GiftIcon";

// Burgundy "Your reward" box, shown wherever a user can pick or start a challenge.
export function RewardBox({ label, text, className = "" }: { label: string; text: string; className?: string }) {
  if (!text) return null;
  return (
    <div className={`flex items-center gap-3 rounded-2xl bg-burgundy px-4 py-3 text-white ${className}`}>
      <GiftIcon size={22} className="shrink-0" />
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-white/75">{label}</p>
        <p className="slab text-lg font-extrabold leading-snug">{text}</p>
      </div>
    </div>
  );
}
