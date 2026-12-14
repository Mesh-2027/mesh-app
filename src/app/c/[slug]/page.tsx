import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { checkinKeyOk, getStudioBySlug, hasVisited, stampedToday } from "@/lib/data";
import { fill, getT, loc } from "@/lib/i18n";
import { checkStampAny, type StampCheck } from "@/lib/rules";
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

  // Which of the visitor's open challenges can this stamp still help finish? The others are greyed out with the reason.
  const visitedBefore = await hasVisited(studio.id, user.id);
  const openJoined = joined
    .filter((j) => !j.enrollment.completed_at && j.challenge.active)
    .map((j) => ({ ...j, check: checkStampAny(j.challenge, j.stamps, studio.id, studio.disciplines) }));
  const why = (j: (typeof openJoined)[number], c: StampCheck) => {
    const free = j.progress.required - j.progress.stamps;
    if (c.helps) return "";
    if (c.reason === "spots") return fill(free === 1 ? t.checkin.whySpotsOne : t.checkin.whySpots, { min: String(j.progress.minSpots), free: String(free), studio: studio.name });
    if (c.reason === "disc") {
      const need = j.progress.disciplines.find((d) => d.tag === c.tag)?.need ?? 1;
      return fill(free === 1 ? t.checkin.whyDiscOne : t.checkin.whyDisc, { need: String(need), free: String(free), disc: t.disc[c.tag] || c.tag });
    }
    return t.checkin.whyFull;
  };
  const counting = openJoined.filter((j) => j.check.helps);
  // Opened from a stamp card's scanner: the stamp counts toward that card, no picker needed (only if it can count there).
  const presetAny = typeof sp.for === "string" ? openJoined.find((j) => j.challenge.slug === sp.for) : undefined;
  const preset = presetAny?.check.helps ? presetAny : undefined;
  // The challenge just refused (or the card it was scanned from), to explain at the top.
  const refused = sp.error === "useless" ? openJoined.find((j) => j.challenge.slug === sp.ch) : presetAny && !preset ? presetAny : undefined;

  const reasonBox = (j: (typeof openJoined)[number]) => (
    <span className="mt-2 block rounded-lg bg-amber-50 p-2.5 text-xs leading-snug text-amber-900">
      <span className="block font-semibold">{t.checkin.notCounting}</span>
      <span className="mt-0.5 block">{why(j, j.check.helps ? { helps: false, reason: "full", left: 0 } : j.check)}</span>
      <Link href={`/challenges/${j.challenge.slug}`} className="mt-1.5 inline-block font-semibold text-burgundy underline">{t.checkin.rules}</Link>
    </span>
  );

  const newChallenges = open.length > 0 && (
    <div className="mt-6">
      <p className="mb-3 font-bold">{t.checkin.startNew}</p>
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
            <button className="btn btn-join mt-4 w-full">{t.me.join} →</button>
          </form>
        ))}
      </div>
    </div>
  );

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

  if (counting.length === 0) {
    return (
      <div>
        {header}
        <p className="mb-4 font-medium">{t.checkin.noneCounts}</p>
        <div className="space-y-2">
          {openJoined.map((j) => (
            <div key={j.challenge.id} className="card bg-neutral-50">
              <p className="font-bold text-neutral-600">{loc(j.challenge, "title", lang)}</p>
              <p className="text-sm text-neutral-500">
                {j.progress.stamps}/{j.progress.required} {t.me.stamps} · {j.progress.spots}/{j.progress.minSpots} {t.me.spots}
              </p>
              {reasonBox(j)}
            </div>
          ))}
        </div>
        {newChallenges}
        <Link href="/spots" className="btn-outline mt-6 w-full">{t.checkin.otherSpots}</Link>
      </div>
    );
  }

  return (
    <div>
      {header}
      {refused && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-bold">{fill(t.checkin.uselessTitle, { title: loc(refused.challenge, "title", lang) })}</p>
          <p className="mt-1">{why(refused, refused.check.helps ? { helps: false, reason: "full", left: 0 } : refused.check)}</p>
          <p className="mt-1">{t.checkin.uselessPicked}</p>
          <Link href={`/challenges/${refused.challenge.slug}`} className="mt-2 inline-block font-semibold text-burgundy underline">{t.checkin.rules}</Link>
        </div>
      )}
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
            {counting.length > 1 && <Link href={`/c/${slug}?${k}`} className="mt-2 inline-block text-sm underline">{t.checkin.change}</Link>}
          </div>
        ) : (
        <fieldset>
          <legend className="mb-3 font-bold">{t.checkin.pick}</legend>
          <div className="space-y-2">
            {openJoined.map((j) => {
              const ok = j.check.helps;
              return (
                <label
                  key={j.challenge.id}
                  className={`card flex items-start gap-3 ${ok ? "cursor-pointer has-[:checked]:border-burgundy has-[:checked]:ring-2 has-[:checked]:ring-burgundy/30" : "cursor-not-allowed bg-neutral-50"}`}
                >
                  <input
                    type="radio"
                    name="challenge_id"
                    value={j.challenge.id}
                    defaultChecked={ok && j.challenge.id === counting[0]?.challenge.id}
                    disabled={!ok}
                    className="mt-1 h-5 w-5 accent-burgundy"
                    required
                  />
                  <span className="min-w-0 flex-1">
                    <span className={`block font-bold ${ok ? "" : "text-neutral-500"}`}>{loc(j.challenge, "title", lang)}</span>
                    <span className="text-sm text-neutral-600">
                      {j.progress.stamps}/{j.progress.required} {t.me.stamps} · {j.progress.spots}/{j.progress.minSpots} {t.me.spots}
                    </span>
                    {!ok && (refused?.challenge.id === j.challenge.id ? <span className="mt-1 block text-xs font-semibold text-amber-800">{t.checkin.seeAbove}</span> : reasonBox(j))}
                  </span>
                </label>
              );
            })}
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
        {!visitedBefore && (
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
        )}
        {sp.error && sp.error !== "already" && sp.error !== "useless" && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{t.checkin.pickError}</p>}
        <button className="btn w-full py-4 text-lg">{t.checkin.submit}</button>
      </form>
    </div>
  );
}
