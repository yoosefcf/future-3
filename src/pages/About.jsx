import PageHeader from '../components/PageHeader';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';
import StatBlock from '../components/StatBlock';
import Button from '../components/Button';
import Seo from '../components/Seo';
import { pageSeo } from '../data/seo';
import { site, whatsappLink } from '../data/site';
import { brands } from '../data/brands';
import { BadgeCheck, Check, Globe, Shield } from '../components/Icons';

const values = [
  {
    title: 'Uncompromising quality',
    text: 'Every instrument and implant system comes from a certified manufacturer — nothing less than what an operating room should be working with.',
  },
  {
    title: 'Authorized partnerships',
    text: 'We are the authorized distributor for Black & Black Surgical (USA) and Trimed (Turkey), bringing their full portfolios to Egypt.',
  },
  {
    title: 'Clinical understanding',
    text: 'Our team knows the workflow behind the instruments, and supports the clinical team after delivery, not only at the sale.',
  },
  {
    title: 'Serving Egyptian healthcare',
    text: 'From university hospitals to private aesthetic and maxillofacial clinics, we supply providers in every governorate.',
  },
];

const steps = [
  { title: 'Direct from the manufacturer', text: 'Official channels, documented batches, no middlemen.' },
  { title: 'Verified authenticity', text: 'Serial numbers and compliance documents that meet medical device standards.' },
  { title: 'After-sales support', text: 'Follow-up with the clinical team, plus training on the systems you buy.' },
  { title: 'Nationwide supply', text: 'Logistics that cover Cairo and the governorates on the same schedule.' },
];

export default function About() {
  return (
    <>
      <Seo title={pageSeo.about.title} description={pageSeo.about.description} path={pageSeo.about.path} />

      <PageHeader
        index="01"
        eyebrow="About us"
        title="A bridge between world-class surgical technology and Egyptian hospitals."
        lede="Future Medical was founded to close the gap between global surgical innovation and Egyptian healthcare providers — an authorized partner for plastic surgery instrumentation and rigid fixation systems."
      />

      <section className="page-x py-14 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <SectionHeading index="01" eyebrow="Our story" title="We start from the surgeon, not the catalog." />

            <div className="mt-7 space-y-4 text-[14.5px] leading-relaxed text-muted">
              <Reveal as="p">
                In reconstructive and aesthetic surgery there is no margin for error. So every
                instrument and implant system we carry is chosen from certified global manufacturers
                and delivered to Egyptian surgeons exactly as it left the factory.
              </Reveal>
              <Reveal as="p" delay={80}>
                Through official, direct channels, healthcare institutions receive authentic equipment,
                verified serial numbers and technical support that meets international biomedical
                standards.
              </Reveal>
              <Reveal as="p" delay={140}>
                We don't only distribute devices. We make sure surgical teams work with dependable
                technology, and can perform delicate procedures with confidence.
              </Reveal>
            </div>

            <div className="mt-10 grid gap-8 sm:grid-cols-2">
              {site.stats.map((stat, index) => (
                <StatBlock key={stat.label} value={stat.value} label={stat.label} delay={index * 80} />
              ))}
            </div>
          </div>

          <Reveal delay={120} className="lg:col-span-5">
            <div className="overflow-hidden rounded border border-line bg-paper shadow-plate">
              <div className="border-b border-line bg-porcelain px-6 py-5">
                <p className="label">Company file</p>
                <p className="mt-2 font-display text-xl text-ink">{site.name}</p>
                <p className="mt-1 text-[12.5px] text-muted">Authorized distributor · {site.founded}</p>
              </div>

              <dl className="divide-y divide-line/70 px-6">
                {[
                  ['Head office', `${site.location.city}, ${site.location.country}`],
                  ['Coverage', 'All governorates'],
                  ['Brands', 'Black & Black Surgical · Trimed'],
                  ['Segments', 'Six specialized families'],
                  ['Working hours', site.hours[0].days],
                ].map(([term, value]) => (
                  <div key={term} className="flex items-baseline justify-between gap-4 py-3.5">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{term}</dt>
                    <dd className="text-right text-[12.5px] text-ink">{value}</dd>
                  </div>
                ))}
              </dl>

              <div className="border-t border-line p-6">
                <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn-primary w-full">
                  Talk to our team
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-line bg-paper">
        <div className="page-x py-14 sm:py-20">
          <SectionHeading index="02" eyebrow="What we stand for" title="Four things we do not compromise" />

          <div className="mt-10 grid gap-3.5 sm:grid-cols-2">
            {values.map((value, index) => (
              <Reveal key={value.title} delay={index * 80}>
                <div className="group h-full rounded border border-line bg-porcelain p-6 transition-all duration-300 hover:-translate-y-1 hover:border-teal/40 hover:bg-paper hover:shadow-plate">
                  <span className="flex h-9 w-9 items-center justify-center rounded-sm bg-paper text-teal shadow-sm">
                    {index === 1 ? <Shield className="h-4 w-4" /> : index === 3 ? <Globe className="h-4 w-4" /> : <BadgeCheck className="h-4 w-4" />}
                  </span>
                  <h3 className="mt-4 font-display text-[17px] text-ink">{value.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted">{value.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="page-x py-14 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHeading index="03" eyebrow="How we work" title="From the factory to the theatre" />
            <Reveal delay={160} className="mt-7">
              <Button to="/official-brands" variant="ghost" arrow>
                Meet the brands
              </Button>
            </Reveal>
          </div>

          <div className="lg:col-span-8">
            <div className="grid gap-x-10 sm:grid-cols-2">
              {steps.map((step, index) => (
                <Reveal key={step.title} delay={index * 90} className="group border-t border-line py-5">
                  <p className="font-mono text-[10px] tracking-[0.2em] text-teal">0{index + 1}</p>
                  <h3 className="mt-2 font-display text-[16px] text-ink">{step.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{step.text}</p>
                </Reveal>
              ))}
            </div>

            <Reveal delay={200} className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 rounded border border-line bg-paper px-5 py-4">
              {['Authorized distribution', 'Compliance sheets', 'Local service', 'Tender documents'].map((item) => (
                <span key={item} className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  <Check className="h-3.5 w-3.5 text-teal" />
                  {item}
                </span>
              ))}
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
