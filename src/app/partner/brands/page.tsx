import { getT } from "@/lib/i18n";
import { partnerCopy } from "@/lib/partnerCopy";
import { partnerLogos } from "@/lib/partnerData";
import { Benefits, Check, CtaButtons, Deal, FinalCta, LogoRow, Problems, SectionTitle, Timeline } from "@/components/PartnerBlocks";
import { RoasCalculator } from "@/components/RoasCalculator";

export const metadata = { title: "Für Brands – The Munich Circuit" };

// Funnel bar widths: a narrowing funnel from impressions to conversion.
const FUNNEL_W = ["100%", "78%", "56%"];

// What brands get from the Circuit: Patrick's full-funnel framing (impressions -> engagement -> conversion)
// and the voucher as marketing spend sized to the brand's target ROAS (content from the brand one-pager).
export default async function BrandPartnerPage() {
  const { lang } = await getT();
  const p = partnerCopy(lang);
  const b = p.brands;
  const { brands, studios } = await partnerLogos();
  const contact = `/kontakt?topic=brand`;

  return (
    <div className="space-y-14">
      <section className="-mx-4 -mt-6 bg-sky px-4 pt-10 pb-10" style={{ background: "var(--color-ink)" }}>
        <p className="kicker">{b.kicker}</p>
        <h1 className="mt-3 text-4xl leading-tight font-extrabold text-white sm:text-5xl">
          {b.titleA}<span>{b.titleB}</span>{b.titleC}
        </h1>
        <p className="mt-4 max-w-xl text-lg text-white/85">{b.lead}</p>
        <p className="mt-4 inline-block rounded-full bg-white/10 px-3 py-1 text-sm font-bold text-white">{b.badge}</p>
        <CtaButtons href={contact} cta={p.cta} how={p.how} />
        <Problems label={p.butToday} items={b.problems} dark />
      </section>

      <LogoRow brands={brands} studios={studios} brandsLabel={p.onBoardBrands} spotsLabel={p.onBoardSpots} />

      <section id="how" className="scroll-mt-20">
        <SectionTitle kicker={b.funnelKicker} title={b.funnelTitle} />
        <ol className="space-y-3">
          {b.funnel.map((f, i) => (
            <li key={f.k} className="flex flex-col items-center">
              <div className="flex w-full flex-col items-center gap-1 rounded-2xl px-5 py-4 text-center text-white sm:py-5"
                style={{ width: FUNNEL_W[i], minWidth: "16rem", background: i === 2 ? "var(--cta)" : i === 1 ? "var(--color-burgundy)" : "#8a9cf3" }}>
                <span className="text-xs font-bold tracking-[0.18em] uppercase opacity-90">{i + 1} · {f.k}</span>
                <span className="text-xl font-extrabold">{f.t}</span>
              </div>
              <p className="mt-2 max-w-md px-2 text-center text-sm text-neutral-600">{f.d}</p>
            </li>
          ))}
        </ol>
        <p className="mt-5 flex gap-3 rounded-2xl bg-sky-light p-4 text-sm font-semibold"><Check className="mt-0.5 text-burgundy" />{b.funnelNote}</p>
      </section>

      <section>
        <SectionTitle kicker={b.spendKicker} title={b.spendTitle}>{b.spendLead}</SectionTitle>
        <RoasCalculator labels={b.calc} />
      </section>

      <section>
        <SectionTitle title={b.compareTitle} />
        <div className="overflow-hidden rounded-2xl border border-neutral-200">
          <div className="grid grid-cols-2 text-xs font-bold tracking-wider uppercase">
            <p className="bg-neutral-100 p-3 text-neutral-500">{b.compareA}</p>
            <p className="bg-burgundy p-3 text-white">{b.compareB}</p>
          </div>
          {b.compare.map((r) => (
            <div key={r.a} className="grid grid-cols-2 border-t border-neutral-200 text-sm">
              <p className="p-3 text-neutral-500">{r.a}</p>
              <p className="flex gap-2 bg-sky-light p-3 font-semibold"><Check className="text-burgundy" />{r.b}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle title={p.youGet} />
        <Benefits items={b.benefits} />
      </section>

      <section className="space-y-3">
        <Deal giveLabel={p.youGive} give={b.give} costLabel={p.yourCost} fee={p.fee} costNote={b.costNote} />
        <Timeline items={[...p.timeline, b.timelineEnd]} />
      </section>

      <FinalCta title={b.finalTitle} note={p.contactNote} href={contact} cta={p.cta} />
    </div>
  );
}
