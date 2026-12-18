import { getT } from "@/lib/i18n";
import { partnerCopy } from "@/lib/partnerCopy";
import { partnerLogos } from "@/lib/partnerData";
import { Benefits, Faq, Check, CompareTable, CtaButtons, Deal, FinalCta, LogoRow, Problems, SectionTitle, Timeline } from "@/components/PartnerBlocks";
import { RoasCalculator } from "@/components/RoasCalculator";

export const metadata = { title: "Für Brands" };

// Funnel band heights narrow from impressions to conversion; colours match the funnel steps.
const FUNNEL_H = ["6rem", "4.75rem", "3.5rem"];
const FUNNEL_BG = ["#8a9cf3", "var(--color-burgundy)", "var(--cta)"];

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
        {/* Horizontal funnel: bands narrow from impressions to conversion. */}
        <div className="flex items-center gap-1.5">
          {b.funnel.map((f, i) => (
            <div key={f.k} className="flex flex-1 flex-col items-center justify-center rounded-2xl px-2 text-center text-white"
              style={{ height: FUNNEL_H[i], background: FUNNEL_BG[i] }}>
              <span className="text-[10px] font-bold tracking-[0.08em] whitespace-nowrap uppercase opacity-90 sm:text-xs sm:tracking-[0.14em]"><span className="hidden sm:inline">{i + 1} · </span>{f.k}</span>
              <span className="mt-0.5 hidden text-lg font-extrabold sm:block">{f.t}</span>
            </div>
          ))}
        </div>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          {b.funnel.map((f, i) => (
            <li key={f.k} className="flex flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white">
              <div className="flex h-56 items-center justify-center bg-sky-light p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/partner/funnel${i + 1}.webp`} alt="" className="max-h-full w-auto max-w-full rounded-2xl object-contain shadow-sm" />
              </div>
              <div className="p-5">
                <div className="sm:hidden">
                  <p className="text-xs font-bold tracking-[0.14em] uppercase" style={{ color: FUNNEL_BG[i] }}>{i + 1} · {f.k}</p>
                  <p className="mt-1 mb-1 text-lg font-extrabold">{f.t}</p>
                </div>
                <p className="text-sm text-neutral-600">{f.d}</p>
              </div>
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
        <CompareTable a={b.compareA} b={b.compareB} rows={b.compare} />
      </section>

      <section>
        <SectionTitle title={p.youGet} />
        <Benefits items={b.benefits} />
      </section>

      <section className="space-y-3">
        <Deal giveLabel={p.youGive} give={b.give} costLabel={p.yourCost} fee={p.fee} costNote={b.costNote} />
        <Timeline items={[...p.timeline, b.timelineEnd]} />
      </section>

      <Faq title={p.faqTitle} items={b.faq} />

      <FinalCta title={b.finalTitle} note={p.contactNote} href={contact} cta={p.cta} />
    </div>
  );
}
