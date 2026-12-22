import PageHeader from '../components/PageHeader';
import Reveal from '../components/Reveal';
import SafeImage from '../components/SafeImage';
import Seo from '../components/Seo';
import { pageSeo } from '../data/seo';
import { Check, WhatsApp } from '../components/Icons';
import { brands } from '../data/brands';
import { site, whatsappLink } from '../data/site';

export default function Brands() {
  return (
    <>
      <Seo title={pageSeo.brands.title} description={pageSeo.brands.description} path={pageSeo.brands.path} />

      <PageHeader
        index="03"
        eyebrow="Official brands"
        title="Authorized distributor for two manufacturers."
        lede="Future Medical holds authorized distribution rights for two respected surgical equipment manufacturers, bringing their full medical portfolios directly to Egypt."
      />

      <section className="page-x py-14 sm:py-20">
        <div className="space-y-16 sm:space-y-24">
          {brands.map((brand, index) => (
            <div key={brand.id} className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <Reveal
                delay={80}
                variant={index % 2 === 1 ? 'right' : 'left'}
                className={`lg:col-span-5 ${index % 2 === 1 ? 'lg:order-2' : ''}`}
              >
                <div
                  className={`corner-ticks relative flex h-[260px] items-center justify-center overflow-hidden rounded border sm:h-[320px] ${
                    brand.darkLogo ? 'border-ink bg-night' : 'border-line bg-paper'
                  }`}
                >
                  <div className="pointer-events-none absolute inset-0 chart-grid opacity-70" aria-hidden="true" />
                  <SafeImage
                    src={brand.logo}
                    alt={brand.name}
                    className="relative h-10 w-auto object-contain"
                    fallback={
                      <span className="relative px-6 text-center font-display text-2xl tracking-[-0.02em] text-ink">
                        {brand.name}
                      </span>
                    }
                  />
                  <span className={`absolute bottom-4 left-4 font-mono text-[9px] uppercase tracking-[0.18em] ${brand.darkLogo ? 'text-white/50' : 'text-muted'}`}>
                    {brand.country}
                  </span>
                </div>
              </Reveal>

              <div className={`lg:col-span-7 ${index % 2 === 1 ? 'lg:order-1' : ''}`}>
                <Reveal as="p" className="label-teal mb-3">
                  {brand.country} partner
                </Reveal>
                <Reveal as="h2" delay={60} className="font-display text-[1.9rem] leading-tight tracking-[-0.03em] text-ink sm:text-4xl">
                  {brand.name}
                </Reveal>
                <Reveal as="p" delay={120} className="mt-4 text-[14px] leading-relaxed text-muted">
                  {brand.intro}
                </Reveal>
                {brand.body.map((paragraph, i) => (
                  <Reveal as="p" key={i} delay={160 + i * 60} className="mt-3 text-[13.5px] leading-relaxed text-muted">
                    {paragraph}
                  </Reveal>
                ))}

                <div className="mt-6 grid gap-x-8 gap-y-2 sm:grid-cols-2">
                  {brand.lines.map((line) => (
                    <Reveal key={line} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal" />
                      <span className="text-[13px] text-ink/85">{line}</span>
                    </Reveal>
                  ))}
                </div>

                <a
                  href={whatsappLink(`Hello Future Medical, I would like to know more about ${brand.name}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost mt-7 inline-flex"
                >
                  <WhatsApp className="h-4 w-4 text-teal" />
                  Ask about {brand.name.split(' ')[0]}
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
