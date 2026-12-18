import { getT } from "@/lib/i18n";
import { partnerCopy } from "@/lib/partnerCopy";
import { partnerLogos } from "@/lib/partnerData";
import { Benefits, Faq, CompareTable, CtaButtons, Deal, FinalCta, LogoRow, Problems, SectionTitle, Steps, Timeline } from "@/components/PartnerBlocks";

export const metadata = { title: "Für Studios & Run Clubs" };

// What studios and run clubs get from the Circuit (content from Patrick's studio one-pager).
export default async function StudioPartnerPage() {
  const { lang } = await getT();
  const p = partnerCopy(lang);
  const s = p.studios;
  const { brands, studios } = await partnerLogos();
  const contact = `/kontakt?topic=studio`;

  return (
    <div className="space-y-14">
      <section className="-mx-4 -mt-6 bg-sky px-4 pt-10 pb-10">
        <p className="kicker">{s.kicker}</p>
        <h1 className="mt-3 text-4xl leading-tight font-extrabold sm:text-5xl">
          {s.titleA}<span>{s.titleB}</span>{s.titleC}
        </h1>
        <p className="mt-4 max-w-xl text-lg text-white/90">{s.lead}</p>
        <p className="mt-4 inline-block rounded-full bg-white/15 px-3 py-1 text-sm font-bold text-white">{s.badge}</p>
        <CtaButtons href={contact} cta={p.cta} how={p.how} />
        <Problems label={p.butToday} items={s.problems} />
      </section>

      <LogoRow brands={brands} studios={studios} brandsLabel={p.onBoardBrands} spotsLabel={p.onBoardSpots} />

      <section>
        <SectionTitle kicker={s.vsKicker} title={<>{s.vsTitleA}<span className="text-burgundy">{s.vsTitleB}</span></>} />
        <CompareTable a={s.vsA} b={s.vsB} rows={s.vs} />
      </section>

      <section id="how" className="scroll-mt-20">
        <SectionTitle kicker={s.solutionKicker} title={<>{s.solutionTitle}<span className="text-burgundy">{s.solutionHl}</span></>} />
        <Steps items={s.steps} images={["/partner/studio-step1.webp", "/partner/studio-step2.webp", "/partner/studio-step3.webp"]} />
      </section>

      <section>
        <SectionTitle title={p.youGet} />
        <Benefits items={s.benefits} />
      </section>

      <section className="space-y-3">
        <Deal giveLabel={p.youGive} give={s.give} costLabel={p.yourCost} fee={p.fee} costNote={s.costNote} />
        <Timeline items={[...p.timeline, s.timelineEnd]} />
      </section>

      <Faq title={p.faqTitle} items={s.faq} />

      <FinalCta title={s.finalTitle} note={p.contactNote} href={contact} cta={p.cta} />
    </div>
  );
}
