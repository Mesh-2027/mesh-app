import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getT, loc } from "@/lib/i18n";
import { userOverview } from "@/lib/progress";
import { UserTabs } from "@/components/UserTabs";
import { CopyButton } from "@/components/CopyButton";
import { extUrl } from "@/lib/extUrl";

export default async function FinishedTab() {
  const user = await requireUser("/me/finished");
  const { t, lang } = await getT();
  const { joined } = await userOverview(user.id);
  // Newest finished challenge first.
  const done = joined
    .filter((j) => j.enrollment.completed_at)
    .sort((a, b) => new Date(b.enrollment.completed_at!).getTime() - new Date(a.enrollment.completed_at!).getTime());
  const fmt = new Intl.DateTimeFormat(lang === "de" ? "de-DE" : "en-GB", { day: "numeric", month: "long", timeZone: "Europe/Berlin" });

  return (
    <div>
      <h1 className="mb-5 text-3xl font-extrabold">{t.me.finishedTitle}</h1>
      <UserTabs active="finished" labels={t.me.tabs} counts={{ finished: done.length }} />
      {done.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-neutral-300 p-8 text-center">
          <p className="mb-5">{t.me.noFinished}</p>
          <Link href="/me" className="btn">{t.me.tabs.cards}</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {done.map(({ challenge: c, enrollment: e }) => {
            const code = e.voucher_code || c.voucher_code;
            const text = loc(c, "voucher_text", lang);
            return (
              <div key={c.id} className="overflow-hidden rounded-3xl border border-neutral-200 shadow-sm">
                <div className="flex items-center gap-3 bg-burgundy p-4 text-white">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {c.brand_logo ? <img src={c.brand_logo} alt={c.brand_name || ""} className="h-full w-full object-cover" /> : <span className="slab text-xs font-bold text-ink">{(c.brand_name || "").slice(0, 2).toUpperCase()}</span>}
                  </span>
                  <div className="min-w-0">
                    <p className="slab truncate font-bold">{loc(c, "title", lang)}</p>
                    <p className="text-xs text-white/70">✓ {fmt.format(new Date(e.completed_at!))}</p>
                  </div>
                </div>
                <div className="border-t-2 border-dashed border-neutral-200 bg-white p-5 text-center">
                  {text && <p className="text-sm text-neutral-600">{text}</p>}
                  <p className="mt-3 text-xs uppercase tracking-widest text-neutral-500">{t.voucher.code}</p>
                  <p className="slab my-1 select-all text-2xl font-extrabold tracking-wider text-burgundy">{code}</p>
                  <div className="mt-3 flex justify-center gap-3">
                    <CopyButton text={code} label={t.voucher.copy} done={t.voucher.copied} />
                    {c.shop_url && <a href={extUrl(c.shop_url)} target="_blank" rel="noopener" className="btn btn-sm">{t.voucher.shop}</a>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
