import { Arrow } from "@/components/Arrow";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser, track } from "@/lib/auth";
import { getChallengeBySlug } from "@/lib/data";
import { q1 } from "@/lib/db";
import { getT, loc } from "@/lib/i18n";
import { BrandMark } from "@/components/BrandMark";
import { CopyButton } from "@/components/CopyButton";
import { extUrl } from "@/lib/extUrl";

export default async function VoucherPage({ params, searchParams }: PageProps<"/voucher/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const user = await requireUser(`/voucher/${slug}`);
  const { t, lang } = await getT();
  const c = await getChallengeBySlug(slug);
  if (!c) notFound();
  const e = await q1<{ completed_at: Date | null; voucher_code: string | null }>(
    "select completed_at, voucher_code from enrollments where profile_id = $1 and challenge_id = $2",
    [user.id, c.id],
  );
  if (!e?.completed_at) {
    return (
      <div className="card text-center">
        <p>{t.voucher.locked}</p>
        <Link href="/me" className="btn mt-5">{t.checkin.back}</Link>
      </div>
    );
  }
  await track(user.id, "voucher_viewed", { challenge_id: c.id });
  const code = e.voucher_code || c.voucher_code;
  const text = loc(c, "voucher_text", lang);
  return (
    <div className="mx-auto max-w-md">
      <div className="overflow-hidden rounded-3xl bg-burgundy text-white shadow-lg">
        <div className="p-6 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-sky">6/6 · {t.voucher.unlocked}</p>
          <h1 className="mt-2 text-3xl font-extrabold">{t.voucher.unlocked}</h1>
          <p className="mt-2 text-white/80">{t.voucher.congrats}</p>
        </div>
        <div className="border-t-2 border-dashed border-white/40 bg-white p-6 text-center text-ink">
          <div className="mb-3 flex justify-center"><BrandMark name={c.brand_name || ""} logo={c.brand_logo} size={44} /></div>
          <p className="font-bold">{loc(c, "title", lang)}</p>
          {text && <p className="mt-1 text-sm text-neutral-600">{text}</p>}
          <p className="mt-5 text-xs uppercase tracking-widest text-neutral-500">{t.voucher.code}</p>
          <p className="slab my-2 select-all text-3xl font-extrabold tracking-wider text-burgundy">{code}</p>
          <div className="mt-3 flex justify-center gap-3">
            <CopyButton text={code} label={t.voucher.copy} done={t.voucher.copied} />
            {c.shop_url && <a href={extUrl(c.shop_url)} target="_blank" rel="noopener" className="btn btn-sm">{t.voucher.shop}</a>}
          </div>
        </div>
      </div>
      {sp.new && <p className="mt-4 text-center text-sm text-neutral-600">{t.voucher.emailed}</p>}
      <p className="mt-6 text-center"><Link href="/me" className="inline-flex items-center gap-1.5 rounded-full bg-burgundy/10 px-3.5 py-1.5 text-sm font-semibold text-burgundy hover:bg-burgundy/15"><Arrow dir="left" /> {t.checkin.back}</Link></p>
    </div>
  );
}
