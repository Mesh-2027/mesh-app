import Link from "next/link";
import { Arrow } from "@/components/Arrow";
import { requireUser } from "@/lib/auth";
import { getT, loc } from "@/lib/i18n";
import { userOverview } from "@/lib/progress";
import { UserTabs } from "@/components/UserTabs";
import { Wallet, type WalletCard } from "@/components/Wallet";

export default async function MePage() {
  const user = await requireUser("/me");
  const { t, lang } = await getT();
  const { joined, checkins, challenges } = await userOverview(user.id);
  const fmt = new Intl.DateTimeFormat(lang === "de" ? "de-DE" : "en-GB", { day: "numeric", month: "short", timeZone: "Europe/Berlin" });

  const cards: WalletCard[] = joined.filter((j) => !j.enrollment.hidden_at).map(({ challenge: c, progress: p, enrollment: e, stamps: ks }) => ({
    slug: c.slug,
    title: loc(c, "title", lang),
    brand: c.brand_name || "",
    logo: c.brand_logo || null,
    reward: loc(c, "voucher_text", lang),
    stamps: p.stamps,
    marks: ks.map((k) => ({ studio_name: k.studio_name, studio_slug: k.studio_slug, studio_has_logo: k.studio_has_logo, studio_has_photo: k.studio_has_photo })),
    required: p.required,
    complete: !!e.completed_at,
    reqs: [
      ...(p.minSpots > 1 ? [{ label: `${Math.min(p.spots, p.minSpots)}/${p.minSpots} Spots`, ok: p.spots >= p.minSpots }] : []),
      ...p.disciplines.map((d) => ({ label: `${Math.min(d.have, d.need)}/${d.need} ${t.disc[d.tag] || d.tag}`, ok: d.have >= d.need })),
    ],
  }));
  const finished = joined.filter((j) => j.enrollment.completed_at).length;

  return (
    <div>
      <h1 className="mb-1 text-3xl font-extrabold">{t.me.hi} {user.first_name}!</h1>
      <p className="mb-5 text-sm text-neutral-600">{t.me.howToStamp}</p>
      <UserTabs active="cards" labels={t.me.tabs} counts={{ finished }} />

      {cards.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-neutral-300 p-8 text-center">
          <p className="mb-5">{t.me.noCards}</p>
          <Link href="/me/challenges" className="btn">{t.me.toChallenges}</Link>
        </div>
      ) : (
        <Wallet
          cards={cards}
          labels={{ details: t.me.details, voucher: t.me.showVoucher, cardDone: t.me.cardDone, yourVoucher: t.me.yourVoucher, openVoucher: t.me.openVoucher, hint: t.me.tapCard, scan: t.me.scan, done: t.me.done }}
          scanner={t.scanner}
        />
      )}
      {cards.length > 0 && (
        <Link
          href="/me/challenges"
          className="mx-auto mt-4 flex w-full max-w-[360px] items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-neutral-300 py-4 font-semibold text-neutral-600 transition hover:border-burgundy hover:text-burgundy"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-burgundy text-lg leading-none text-white">+</span>
          {t.me.addChallenge}
        </Link>
      )}

      <section className="mt-10">
        <h2 className="mb-3 text-xl font-bold">{t.me.history}</h2>
        {checkins.length === 0 ? (
          <p className="text-sm text-neutral-600">{t.me.noHistory}</p>
        ) : (
          <ul className="divide-y divide-neutral-100 rounded-2xl border border-neutral-200">
            {checkins.map((k) => (
              <li key={k.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <span>
                  <span className="font-medium">{k.studio_name}</span>
                  {k.discipline && <span className="text-neutral-500"> · {t.disc[k.discipline] || k.discipline}</span>}
                  <span className="text-neutral-500"> · {loc(challenges.find((c) => c.id === k.challenge_id) || {}, "title", lang)}</span>
                </span>
                <span className="shrink-0 text-neutral-500">{fmt.format(new Date(k.created_at))}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4"><Link href="/spots" className="inline-flex items-center gap-1.5 rounded-full bg-burgundy/10 px-3.5 py-1.5 text-sm font-semibold text-burgundy hover:bg-burgundy/15">{t.me.spotsList} <Arrow /></Link></p>
      </section>
    </div>
  );
}
