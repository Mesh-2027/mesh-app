import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { checkinKeyOk, getStudioBySlug, stampedToday } from "@/lib/data";
import { getT, loc } from "@/lib/i18n";
import { userOverview } from "@/lib/progress";
import { checkinAction, joinAction } from "@/app/actions/user";
import { StampCard } from "@/components/StampCard";
import { BrandMark } from "@/components/BrandMark";
import { RewardBox } from "@/components/RewardBox";

export default async function CheckinPage({ params, searchParams }: PageProps<"/c/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const { t, lang } = await getT();
  const studio = await getStudioBySlug(slug);
  if (!studio || !studio.active) return <p className="py-10 text-center">{t.checkin.unknown}</p>;
  const key = typeof sp.k === "string" ? sp.k : "";
  const k = `k=${encodeURIComponent(key)}`;
  const user = await requireUser(`/c/${slug}?${k}`);
  const { joined, open } = await userOverview(user.id);

  const header = (
    <div className="mb-6 rounded-2xl bg-sky p-5">
      <p className="kicker">{t.checkin.title}</p>
      <h1 className="mt-1 text-2xl font-extrabold">{studio.name}</h1>
      <p className="text-sm text-neutral-700">{studio.disciplines.map((d) => t.disc[d] || d).join(" · ")}</p>
    </div>
  );

  if (typeof sp.done === "string") {
    const item = joined.find((j) => j.challenge.slug === sp.done);
    return (
      <div>
        {header}
        <div className="card text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-burgundy text-3xl text-white">✓</div>
          <h2 className="text-2xl font-extrabold">{t.checkin.done}</h2>
          {item && (
            <div className="mt-5 text-left">
              <p className="mb-3 font-bold">{loc(item.challenge, "title", lang)}</p>
              <StampCard progress={item.progress} stamps={item.stamps} labels={{ stamps: t.me.stamps, spots: t.me.spots, disc: t.disc }} />
            </div>
          )}
          <Link href="/me" className="btn mt-6 w-full">{t.checkin.back}</Link>
        </div>
      </div>
    );
  }

  // Only the poster link (with its secret key) can give a stamp; a typed /c/<name> link can't.
  if (!(await checkinKeyOk(studio.id, key))) {
    return (
      <div>
        {header}
        <div className="card text-center">
          <p className="text-lg">{t.checkin.scanOnSite}</p>
          <Link href="/me" className="btn mt-6 w-full">{t.checkin.back}</Link>
        </div>
      </div>
    );
  }

  if (sp.error === "already" || (await stampedToday(user.id, studio.id))) {
    return (
      <div>
        {header}
        <div className="card text-center">
          <p className="text-lg">{t.checkin.already}</p>
          <Link href="/me" className="btn mt-6 w-full">{t.checkin.back}</Link>
        </div>
      </div>
    );
  }

  const openJoined = joined.filter((j) => !j.enrollment.completed_at && j.challenge.active);
  // Opened from a stamp card's scanner: the stamp counts toward that card, no picker needed.
  const preset = typeof sp.for === "string" ? openJoined.find((j) => j.challenge.slug === sp.for) : undefined;

  if (openJoined.length === 0) {
    return (
      <div>
        {header}
        <p className="mb-4 font-medium">{joined.length ? t.checkin.noOpen : t.checkin.joinFirst}</p>
        <div className="space-y-3">
          {open.map((c) => (
            <form key={c.id} action={joinAction} className="card">
              <input type="hidden" name="challenge_id" value={c.id} />
              <input type="hidden" name="back" value={`/c/${slug}?${k}`} />
              <div className="flex items-center gap-3">
                <BrandMark name={c.brand_name || ""} logo={c.brand_logo} size={40} />
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-widest text-neutral-500">{c.brand_name}</p>
                  <p className="font-bold">{loc(c, "title", lang)}</p>
                </div>
              </div>
              <RewardBox label={t.me.reward} text={loc(c, "voucher_text", lang)} className="mt-4" />
              <p className="mt-3 text-sm text-neutral-600">{loc(c, "description", lang)}</p>
              <button className="btn btn-join mt-4 w-full">{t.me.join} →</button>
            </form>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      {header}
      <form action={checkinAction} className="space-y-6">
        <input type="hidden" name="studio" value={slug} />
        <input type="hidden" name="k" value={key} />
        {preset && <input type="hidden" name="for" value={preset.challenge.slug} />}
        {preset ? (
          <div className="card border-burgundy">
            <input type="hidden" name="challenge_id" value={preset.challenge.id} />
            <p className="text-sm text-neutral-600">{t.checkin.countsFor}</p>
            <p className="font-bold">{loc(preset.challenge, "title", lang)}</p>
            <p className="text-sm text-neutral-600">
              {preset.progress.stamps}/{preset.progress.required} {t.me.stamps} · {preset.progress.spots}/{preset.progress.minSpots} {t.me.spots}
            </p>
            {openJoined.length > 1 && <Link href={`/c/${slug}?${k}`} className="mt-2 inline-block text-sm underline">{t.checkin.change}</Link>}
          </div>
        ) : (
        <fieldset>
          <legend className="mb-3 font-bold">{t.checkin.pick}</legend>
          <div className="space-y-2">
            {openJoined.map((j, i) => (
              <label key={j.challenge.id} className="card flex cursor-pointer items-center gap-3 has-[:checked]:border-burgundy has-[:checked]:ring-2 has-[:checked]:ring-burgundy/30">
                <input type="radio" name="challenge_id" value={j.challenge.id} defaultChecked={i === 0} className="h-5 w-5 accent-burgundy" required />
                <span className="flex-1">
                  <span className="block font-bold">{loc(j.challenge, "title", lang)}</span>
                  <span className="text-sm text-neutral-600">
                    {j.progress.stamps}/{j.progress.required} {t.me.stamps} · {j.progress.spots}/{j.progress.minSpots} {t.me.spots}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        )}
        {studio.disciplines.length > 1 && (
          <fieldset>
            <legend className="mb-3 font-bold">{t.checkin.whichClass}</legend>
            <div className="flex flex-wrap gap-2">
              {studio.disciplines.map((d) => (
                <label key={d} className="cursor-pointer rounded-xl border border-neutral-300 px-4 py-3 font-semibold has-[:checked]:border-burgundy has-[:checked]:bg-burgundy has-[:checked]:text-white">
                  <input type="radio" name="discipline" value={d} className="sr-only" required />
                  {t.disc[d] || d}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <fieldset>
          <legend className="mb-3 font-bold">{t.checkin.firstTime}</legend>
          <div className="grid grid-cols-2 gap-3">
            {[["yes", t.checkin.yes], ["no", t.checkin.no]].map(([v, label]) => (
              <label key={v} className="card flex cursor-pointer items-center justify-center gap-2 py-4 font-bold has-[:checked]:border-burgundy has-[:checked]:bg-burgundy has-[:checked]:text-white">
                <input type="radio" name="first_time" value={v} className="sr-only" required />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        {sp.error && sp.error !== "already" && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{t.checkin.pickError}</p>}
        <button className="btn w-full py-4 text-lg">{t.checkin.submit}</button>
      </form>
    </div>
  );
}
