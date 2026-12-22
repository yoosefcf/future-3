import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { site, whatsappLink, mailLink, telLink, mapsLink } from '../data/site';
import { categories } from '../data/categories';
import { brands } from '../data/brands';
import { getProducts } from '../lib/api';
import { productId } from '../lib/products';
import { useParallax } from '../hooks/useParallax';
import Reveal from '../components/Reveal';
import SplitWords from '../components/SplitWords';
import Marquee from '../components/Marquee';
import StatBlock from '../components/StatBlock';
import ProductCard from '../components/ProductCard';
import SectionHeading from '../components/SectionHeading';
import Seo from '../components/Seo';
import { pageSeo } from '../data/seo';
import Button from '../components/Button';
import {
  ArrowUpRight,
  BadgeCheck,
  Clock,
  Globe,
  Mail,
  MapPin,
  Phone,
  Scalpel,
  Shield,
  Star,
  Truck,
  WhatsApp,
} from '../components/Icons';

export default function Home() {
  const [items, setItems] = useState([]);
  const [catalogStatus, setCatalogStatus] = useState('loading');
  const panelRef = useParallax(46);

  useEffect(() => {
    let alive = true;
    getProducts()
      .then((products) => {
        if (!alive) return;
        setItems(products);
        setCatalogStatus('ready');
      })
      .catch(() => {
        if (alive) setCatalogStatus('error');
      });
    return () => {
      alive = false;
    };
  }, []);

  const featured = items.slice(0, 4);

  return (
    <>
      <Seo title={pageSeo.home.title} description={pageSeo.home.description} path={pageSeo.home.path} />

      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 chart-grid opacity-70" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-32 top-10 h-80 w-80 rounded-full bg-teal-soft/80 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-64 w-64 rounded-full bg-teal-soft/50 blur-3xl" aria-hidden="true" />

        <div className="page-x relative grid gap-12 pb-16 pt-12 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:pb-24 lg:pt-20">
          <div>
            <Reveal className="mb-6 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2.5 rounded-sm border border-teal/25 bg-paper px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-teal">
                <span className="pulse-dot relative h-1.5 w-1.5 rounded-full bg-teal" />
                Authorized distributor
              </span>
              <span className="label">Egypt · since {site.founded}</span>
            </Reveal>

            <SplitWords
              as="h1"
              text="Instruments built for the operating room."
              step={70}
              className="display-xl max-w-[16ch] text-ink"
            />

            <Reveal as="p" delay={320} className="mt-6 max-w-lg text-[15px] leading-relaxed text-muted sm:text-base">
              Future Medical brings Black &amp; Black Surgical (USA) and Trimed (Turkey) to hospitals and
              clinics across Egypt — precision instruments, implants and the support that keeps them working.
            </Reveal>

            <Reveal delay={400} className="mt-8 flex flex-wrap items-center gap-3">
              <Button to="/products" variant="primary" arrow>
                Browse the products
              </Button>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                <WhatsApp className="h-4 w-4 text-teal" />
                Order on WhatsApp
              </a>
            </Reveal>

            <Reveal delay={480} className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-line pt-6">
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-teal/70" />
                <span className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-muted">
                  Genuine,
                  <br />
                  manufacturer-backed
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Truck className="h-5 w-5 text-teal/70" />
                <span className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-muted">
                  Nationwide
                  <br />
                  hospital supply
                </span>
              </div>
              <div className="flex items-center gap-3">
                <BadgeCheck className="h-5 w-5 text-teal/70" />
                <span className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-muted">
                  Local service
                  <br />
                  &amp; spare parts
                </span>
              </div>
            </Reveal>
          </div>

          <div ref={panelRef} className="relative">
            <Reveal variant="scale" delay={120} className="relative">
              <div className="corner-ticks relative overflow-hidden rounded border border-line bg-paper shadow-lift">
                <div className="flex items-center justify-between border-b border-line px-4 py-3">
            
                </div>

                <div className="relative aspect-[5/3.4] overflow-hidden bg-porcelain">
                  <div className="pointer-events-none absolute inset-0 chart-grid opacity-80" aria-hidden="true" />
                  <img
                    src="/hero-bg.png"
                    alt="Surgical instruments"
                    className="h-full w-full object-cover brightness-110 saturate-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-night/80 via-night/20 to-transparent" />

                  <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-sm border border-line bg-paper/95 px-2.5 py-1.5 backdrop-blur">
                    <Scalpel className="h-3.5 w-3.5 text-teal" />
                  </div>
                </div>

                <dl className="divide-y divide-line/70 px-4 py-1">
                  {[
                    ['Brands', 'Black & Black Surgical · Trimed'],
                    ['Segments', '6 specialized families'],
                    ['Coverage', 'All governorates'],
                    ['Reply time', 'Same working day'],
                    ['Catalog', catalogStatus === 'ready' ? `${items.length} REFs` : 'Live from the database'],
                  ].map(([term, value]) => (
                    <div key={term} className="flex items-baseline justify-between gap-4 py-2.5">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{term}</dt>
                      <dd className="text-right text-[12.5px] text-ink">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

            </Reveal>
          </div>
        </div>

        <div className="relative border-y border-teal-deep/20 bg-teal py-3 text-white">
          <Marquee
            items={categories.map((category) => category.title)}
            className="font-mono text-[11px] uppercase tracking-[0.2em]"
          />
        </div>
      </section>

      <section className="page-x py-14 sm:py-16">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {site.stats.map((stat, index) => (
            <StatBlock key={stat.label} value={stat.value} label={stat.label} delay={index * 90} />
          ))}
        </div>
      </section>

      <section className="page-x pb-16 sm:pb-20">
        <SectionHeading
          index="01"
          eyebrow="Segments"
          title="Six families, one operating room standard"
          lede="Each segment carries a full product line with documented specifications, from rhinoplasty sets to titanium fixation."
          action={
            <Button to="/products" variant="ghost" arrow>
              All products
            </Button>
          }
        />

        <div className="mt-10 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, index) => (
            <Reveal key={category.id} delay={index * 70}>
              <Link
                to="/products"
                className="group relative flex h-full flex-col justify-between overflow-hidden rounded border border-line bg-paper p-6 transition-all duration-500 ease-soft hover:-translate-y-1 hover:border-teal/40 hover:shadow-lift"
              >
                <span className="pointer-events-none absolute inset-x-0 bottom-0 h-0 bg-teal-soft/60 transition-all duration-500 ease-soft group-hover:h-full" />

                <div className="relative">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] tracking-[0.2em] text-teal">{category.index}</span>
                    <ArrowUpRight className="h-4 w-4 text-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-teal" />
                  </div>
                  <h3 className="mt-4 font-display text-[19px] leading-snug text-ink">{category.title}</h3>
                  <p className="mt-2.5 text-[13px] leading-relaxed text-muted">{category.short}</p>
                </div>

                <span className="relative mt-6 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-teal opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  View products
                  <span className="h-px w-6 bg-teal" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-paper">
        <div className="page-x py-16 sm:py-20">
          <SectionHeading
            index="02"
            eyebrow="From the catalog"
            title="A short selection"
            lede="A few of the instruments hospitals ask for most. Every order is confirmed with our team before it ships."
            action={
              <Button to="/products" variant="ghost" arrow>
                Browse all
              </Button>
            }
          />

          {featured.length > 0 ? (
            <div className="mt-10 grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
              {featured.map((product, index) => (
                <ProductCard key={productId(product)} product={product} delay={index * 80} />
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded border border-dashed border-line bg-paper px-6 py-10 text-center">
              <p className="text-[13.5px] leading-relaxed text-muted">
                {catalogStatus === 'loading'
                  ? 'Loading the catalog from our server.'
                  : catalogStatus === 'error'
                    ? 'The catalog is not reachable right now. Browse it again in a moment, or ask us on WhatsApp.'
                    : 'The catalog is empty at the moment. Ask us on WhatsApp and we will find what you need.'}
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="page-x py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading
              index="03"
              eyebrow="Why Future Medical"
              title="Authorized, documented, and reachable"
              lede="We supply only what the manufacturer backs. Every instrument arrives with its paperwork, and the same team answers before and after the sale."
            />

            <div className="mt-9 space-y-1">
              {[
                {
                  icon: Shield,
                  title: 'Genuine stock only',
                  body: 'Authorized distribution for Black & Black Surgical and Trimed — no grey imports, full compliance sheets on request.',
                },
                {
                  icon: Globe,
                  title: 'Two manufacturers, one supplier',
                  body: 'Plastic surgery instrumentation from the USA and craniomaxillofacial fixation from Turkey, on one purchase order.',
                },
                {
                  icon: BadgeCheck,
                  title: 'Support after delivery',
                  body: 'Service, spare parts and consumables handled locally, so a repair never waits on an international shipment.',
                },
              ].map((item, index) => (
                <Reveal key={item.title} delay={index * 110} className="group flex gap-4 border-t border-line py-5">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-line bg-paper text-teal transition-colors duration-300 group-hover:border-teal group-hover:bg-teal group-hover:text-white">
                    <item.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-display text-[16px] text-ink">{item.title}</h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{item.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {brands.map((brand, index) => (
              <Reveal key={brand.id} delay={index * 120} variant="right">
                <Link
                  to="/official-brands"
                  className="group flex h-full flex-col justify-between rounded border border-line bg-paper p-6 transition-all duration-500 hover:border-teal/40 hover:shadow-lift"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex h-12 items-center rounded-sm px-3 ${
                        brand.darkLogo ? 'bg-night' : 'border border-line bg-paper'
                      }`}
                    >
                      <img src={brand.logo} alt={brand.name} className="max-h-8 max-w-[140px] object-contain" />
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                      {brand.countryEn}
                    </span>
                  </div>
                  <div className="mt-6">
                    <h3 className="font-display text-[17px] text-ink">{brand.name}</h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-muted">{brand.intro}</p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-teal">
                    {brand.lines.length} product lines
                    <span className="h-px w-6 bg-teal transition-all duration-300 group-hover:w-10" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-paper">
        <div className="page-x py-16 sm:py-20">
          <SectionHeading
            index="04"
            eyebrow="Visit & contact"
            title="Talk to a specialist, not a form"
            lede="Send a product name on WhatsApp and we will confirm price, availability and delivery the same working day."
            action={
              <Button to="/contact" variant="primary" arrow>
                Contact page
              </Button>
            }
          />

          <div className="mt-10 grid gap-3.5 md:grid-cols-3">
            {[
              {
                icon: MapPin,
                label: 'Head office',
                value: `${site.location.city}, ${site.location.country}`,
                note: site.location.note,
                href: mapsLink,
              },
              {
                icon: Clock,
                label: 'Working hours',
                value: `${site.hours[0].days}`,
                note: `${site.hours[0].time} · ${site.hours[2].days} ${site.hours[2].time.toLowerCase()}`,
                href: null,
              },
              {
                icon: WhatsApp,
                label: 'WhatsApp',
                value: site.whatsapp.display,
                note: 'Fastest reply — send a photo of what you need.',
                href: whatsappLink(),
              },
            ].map((item, index) => (
              <Reveal key={item.label} delay={index * 90}>
                <a
                  href={item.href || undefined}
                  target={item.href ? '_blank' : undefined}
                  rel={item.href ? 'noopener noreferrer' : undefined}
                  className="group block h-full rounded border border-line bg-porcelain p-6 transition-colors duration-300 hover:border-teal/40 hover:bg-paper"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-sm bg-paper text-teal shadow-sm">
                    <item.icon className="h-4 w-4" />
                  </span>
                  <p className="mt-4 label">{item.label}</p>
                  <p className="mt-2 font-display text-[17px] text-ink">{item.value}</p>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{item.note}</p>
                </a>
              </Reveal>
            ))}
          </div>

          <Reveal delay={120} className="mt-3.5 grid gap-3.5 sm:grid-cols-2">
            <a
              href={telLink}
              className="group flex items-center justify-between rounded border border-line bg-porcelain px-6 py-5 transition-colors duration-300 hover:border-teal/40 hover:bg-paper"
            >
              <span className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-teal" />
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Sales hotline</span>
              </span>
              <span className="text-[14px] text-ink">{site.phone.display}</span>
            </a>
            <a
              href={mailLink}
              className="group flex items-center justify-between rounded border border-line bg-porcelain px-6 py-5 transition-colors duration-300 hover:border-teal/40 hover:bg-paper"
            >
              <span className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-teal" />
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Email</span>
              </span>
              <span className="text-[14px] text-ink">{site.email}</span>
            </a>
          </Reveal>
        </div>
      </section>

      <section className="relative overflow-hidden bg-night text-white">
        <div className="pointer-events-none absolute inset-0 opacity-[0.12] dot-grid" aria-hidden="true" />
        <div className="page-x relative flex flex-col items-start justify-between gap-8 py-14 sm:py-16 md:flex-row md:items-center">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-teal-tint">Ready when you are</p>
            <h2 className="mt-3 max-w-xl font-display text-[1.9rem] leading-[1.05] tracking-[-0.03em] sm:text-4xl">
              Send us the list. We will come back with a quote.
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button href={whatsappLink()} variant="light" arrow>
              WhatsApp us
            </Button>
            <Button to="/contact" variant="dark">
              Request a quote
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
