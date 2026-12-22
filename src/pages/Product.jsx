import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCategories, getProduct } from '../lib/api';
import { categoryId, categoryIndex, categoryName, productId, relatedIds } from '../lib/products';
import { site, whatsappLink, mailLink, telLink } from '../data/site';
import { formatPrice } from '../lib/format';
import { breadcrumbSchema, productSchema, productSeo } from '../data/seo';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';
import Button from '../components/Button';
import Seo from '../components/Seo';
import SafeImage from '../components/SafeImage';
import {
  ArrowRight,
  BadgeCheck,
  ChevronDown,
  Mail,
  Phone,
  Scalpel,
  Shield,
  Truck,
  WhatsApp,
} from '../components/Icons';
import { cn } from '../lib/cn';

const SPEC_LABELS = [
  ['ref', 'Reference'],
  ['diameter', 'Diameter'],
  ['length', 'Length'],
  ['tip', 'Tip'],
  ['connection', 'Connection'],
  ['use', 'Use'],
  ['material', 'Material'],
  ['reprocessing', 'Reprocessing'],
  ['barcode', 'Barcode'],
];

const VIEW_LABELS = {
  main: 'Main view',
  hero: 'Hero view',
  detail: 'Detail',
  features: 'Features',
  gallery: 'View',
};

function Faqs({ items }) {
  const [open, setOpen] = useState(0);

  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item, index) => (
        <div key={item.question}>
          <button
            type="button"
            onClick={() => setOpen(open === index ? -1 : index)}
            className="flex w-full items-center justify-between gap-4 py-4 text-left"
            aria-expanded={open === index}
          >
            <span className="font-display text-[15px] text-ink">{item.question}</span>
            <ChevronDown
              className={cn('h-4 w-4 shrink-0 text-muted transition-transform duration-300', open === index && 'rotate-180')}
            />
          </button>
          <div className={cn('accordion-body', open === index && 'accordion-open')}>
            <div>
              <p className="pb-4 text-[13px] leading-relaxed text-muted">{item.answer}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Block({ title, children }) {
  return (
    <section className="mt-9 border-t border-line pt-7">
      <h2 className="font-display text-[19px] tracking-[-0.02em] text-ink">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function Product() {
  const { reference } = useParams();
  const [state, setState] = useState({ status: 'loading', product: null, related: [], categories: {}, error: '' });
  const [attempt, setAttempt] = useState(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let alive = true;
    setState({ status: 'loading', product: null, related: [], categories: {}, error: '' });
    setActive(0);

    (async () => {
      try {
        const product = await getProduct(reference);
        let categories = {};
        const populated = product.category && typeof product.category === 'object' && product.category.name;

        if (categoryId(product) && !populated) {
          const list = await getCategories().catch(() => []);
          categories = categoryIndex(list);
        }

        const ids = relatedIds(product).slice(0, 4);
        const settled = await Promise.allSettled(ids.map((id) => getProduct(id)));
        const related = settled.filter((item) => item.status === 'fulfilled').map((item) => item.value);

        if (!alive) return;
        setState({ status: 'ready', product, related, categories, error: '' });
      } catch (error) {
        if (!alive) return;
        setState({
          status: error.status === 404 ? 'missing' : 'error',
          product: null,
          related: [],
          categories: {},
          error: error.message,
        });
      }
    })();

    return () => {
      alive = false;
    };
  }, [reference, attempt]);

  if (state.status === 'loading') {
    return (
      <div className="page-x py-10 lg:py-14" aria-busy="true" aria-live="polite">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="aspect-square animate-pulse rounded border border-line bg-line/25" />
          <div className="space-y-4">
            <div className="h-2.5 w-40 animate-pulse rounded bg-line/40" />
            <div className="h-9 w-4/5 animate-pulse rounded bg-line/40" />
            <div className="h-5 w-1/3 animate-pulse rounded bg-line/30" />
            <div className="h-24 w-full animate-pulse rounded bg-line/25" />
          </div>
        </div>
        <p className="sr-only">Loading this product from the server</p>
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="page-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <p className="label">Not available</p>
        <h1 className="mt-3 font-display text-3xl text-ink">This product did not load</h1>
        <p className="mt-3 max-w-md text-[14px] leading-relaxed text-muted">
          Our server did not answer. Nothing is being shown from a saved copy, so try again in a moment, or ask us
          on WhatsApp and we will send the details.
        </p>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted/70">{state.error}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button onClick={() => setAttempt((value) => value + 1)} variant="primary">
            Try again
          </Button>
          <Button to="/products" variant="ghost" arrow>
            Back to catalog
          </Button>
        </div>
      </div>
    );
  }

  if (state.status === 'missing') {
    return (
      <div className="page-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <p className="label">Not found</p>
        <h1 className="mt-3 font-display text-3xl text-ink">This product is not in the catalog</h1>
        <p className="mt-3 max-w-md text-[14px] leading-relaxed text-muted">
          It may have been renamed or moved. Browse the full catalog, or ask us on WhatsApp and we will find it.
        </p>
        <div className="mt-7 flex gap-3">
          <Button to="/products" variant="primary" arrow>
            Back to catalog
          </Button>
          <Button href={whatsappLink()} variant="ghost">
            <WhatsApp className="h-4 w-4 text-teal" />
            Ask on WhatsApp
          </Button>
        </div>
      </div>
    );
  }

  const product = state.product;
  const images = product.images || [];
  const amount = product.price && product.price.amount;
  const hasPrice = Number(amount) > 0 && !(product.price && product.price.isOnRequest);
  const specs = SPEC_LABELS.map(([key, label]) => [label, product.specifications && product.specifications[key]]).filter(
    ([, value]) => value,
  );
  const features = product.features || [];
  const uses = product.clinicalUses || [];
  const faqs = product.faqs || [];
  const related = state.related;
  const category = categoryName(product, state.categories);
  const orderMessage = `Hello Future Medical, I would like to order: ${product.name} (${product.reference}).`;
  const seo = productSeo(product, category);
  const current = images[active] || images[0] || null;

  return (
    <>
      <Seo
        title={seo.title}
        description={seo.description}
        path={seo.path}
        image={seo.image}
        type="product"
        jsonLd={[
          productSchema(product, category),
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Products', path: '/products' },
            { name: product.name, path: seo.path },
          ]),
        ]}
      />

      <div className="border-b border-line bg-paper">
        <div className="page-x flex items-center gap-2 py-3.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          <Link to="/" className="transition-colors hover:text-teal">Home</Link>
          <span>/</span>
          <Link to="/products" className="transition-colors hover:text-teal">Products</Link>
          <span className="hidden sm:inline">/</span>
          <span className="hidden truncate text-ink sm:inline">{product.name}</span>
        </div>
      </div>

      <section className="page-x py-8 lg:py-12">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">

          <Reveal variant="scale">
            <div className="sticky top-24">
              <div className="corner-ticks relative overflow-hidden rounded border border-line bg-paper">
                <div className="relative aspect-square bg-white">
                  <SafeImage
                    src={current && current.url}
                    alt={current ? current.alt || `${product.name}, ${VIEW_LABELS[current.viewType] || 'view'}` : product.name}
                    width="800"
                    height="800"
                    fetchpriority="high"
                    className="h-full w-full object-contain p-6"
                    fallback={
                      <div className="relative flex h-full w-full flex-col items-center justify-center gap-5 bg-[#132b3d]">
                        <div className="pointer-events-none absolute inset-0 chart-grid opacity-70" aria-hidden="true" />
                        <Scalpel className="relative h-20 w-20 text-teal/35" />
                        <span className="relative max-w-[70%] text-center font-mono text-[10px] uppercase leading-relaxed tracking-[0.18em] text-muted/70">
                          Photo on request
                        </span>
                      </div>
                    }
                  />

                  {current && (
                    <span className="absolute left-0 top-0 bg-teal px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white">
                      {VIEW_LABELS[current.viewType] || 'View'}
                    </span>
                  )}
                </div>

                {images.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto border-t border-line px-3 py-3 no-scrollbar">
                    {images.map((image, index) => (
                      <button
                        key={image.url}
                        type="button"
                        onClick={() => setActive(index)}
                        aria-label={`Show ${VIEW_LABELS[image.viewType] || 'view'} ${index + 1}`}
                        aria-current={index === active}
                        className={cn(
                          'h-16 w-16 shrink-0 overflow-hidden rounded-sm border bg-white transition-colors',
                          index === active ? 'border-teal' : 'border-line hover:border-teal/50',
                        )}
                      >
                        <SafeImage
                          src={image.url}
                          alt={image.alt || `${product.name}, ${VIEW_LABELS[image.viewType] || 'view'} thumbnail`}
                          loading="lazy"
                          width="800"
                          height="800"
                          className="h-full w-full object-contain p-1"
                          fallback={
                            <span className="flex h-full w-full items-center justify-center bg-[#132b3d]">
                              <Scalpel className="h-4 w-4 text-teal/40" />
                            </span>
                          }
                        />
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  <span>REF {product.reference}</span>
                  <span className="flex items-center gap-1.5 text-teal">
                    <Shield className="h-3.5 w-3.5" />
                    {hasPrice ? 'In stock' : 'On request'}
                  </span>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2">
                {[Shield, Truck, BadgeCheck].map((Icon, index) => (
                  <div
                    key={index}
                    className="flex flex-col items-center gap-1.5 rounded border border-line bg-paper py-3 text-center"
                  >
                    <Icon className="h-4 w-4 text-teal/70" />
                    <span className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-muted">
                      {['Genuine', 'Delivery', 'Support'][index]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <div>
            <Reveal className="flex flex-wrap items-center gap-3">
              <span className="label-teal">{product.manufacturer}</span>
              {category && (
                <>
                  <span className="h-px w-6 bg-line" aria-hidden="true" />
                  <span className="label">{category}</span>
                </>
              )}
            </Reveal>

            <Reveal as="h1" delay={80} className="mt-4 font-display text-[2rem] leading-[1.05] tracking-[-0.03em] text-ink sm:text-[2.6rem]">
              {product.name}
            </Reveal>

            <Reveal delay={140} className="mt-4 flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {product.family && <span>{product.family}</span>}
              {product.family && product.availability && <span className="h-3 w-px bg-line" aria-hidden="true" />}
              {product.availability && <span>{product.availability}</span>}
            </Reveal>

            <Reveal delay={200} className="mt-6 flex items-end gap-3 border-y border-line py-5">
              {hasPrice ? (
                <>
                  <span className="font-display text-[2.6rem] leading-none tracking-[-0.03em] text-ink">
                    {formatPrice(amount)}
                  </span>
                  <span className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                    {product.price.currency}
                  </span>
                </>
              ) : (
                <span className="font-display text-[2rem] leading-none tracking-[-0.03em] text-ink">
                  Price on request
                </span>
              )}
              <span className="mb-1.5 ml-auto font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                Confirmed on WhatsApp
              </span>
            </Reveal>

            {product.shortDescription && (
              <Reveal as="p" delay={260} className="mt-6 text-[14px] leading-relaxed text-muted sm:text-[15px]">
                {product.shortDescription}
              </Reveal>
            )}

            {specs.length > 0 && (
              <Reveal delay={320} className="mt-6">
                <h2 className="label mb-2">Key specifications</h2>
                <dl>
                  {specs.map(([label, value]) => (
                    <div key={label} className="spec-row">
                      <span className="h-1 w-1 rounded-full bg-teal" aria-hidden="true" />
                      <dt className="text-ink/85">{label}</dt>
                      <dd className="ml-2 font-mono text-[11.5px] text-ink/70" dir="ltr">
                        {value}
                      </dd>
                      <span className="lead" aria-hidden="true" />
                    </div>
                  ))}
                </dl>
              </Reveal>
            )}

            <Reveal delay={380} className="mt-7 space-y-2.5">
              <a
                href={whatsappLink(orderMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary w-full py-4 text-[14px]"
              >
                <WhatsApp className="h-5 w-5" />
                Order on WhatsApp
              </a>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <a href={telLink} className="btn-ghost w-full">
                  <Phone className="h-4 w-4 text-teal" />
                  Call sales
                </a>
                <a href={mailLink} className="btn-ghost w-full">
                  <Mail className="h-4 w-4 text-teal" />
                  Email us
                </a>
              </div>
              <p className="pt-1 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                Stock, delivery and payment confirmed on WhatsApp
              </p>
            </Reveal>

            {features.length > 0 && (
              <Reveal delay={420}>
                <Block title="Features">
                  <ul>
                    {features.map((feature) => (
                      <li key={feature} className="spec-row">
                        <span className="h-1 w-1 rounded-full bg-teal" aria-hidden="true" />
                        <span className="text-ink/85">{feature}</span>
                        <span className="lead" aria-hidden="true" />
                      </li>
                    ))}
                  </ul>
                </Block>
              </Reveal>
            )}

            {uses.length > 0 && (
              <Reveal delay={460}>
                <Block title="Clinical uses">
                  <ul className="space-y-2">
                    {uses.map((use) => (
                      <li key={use} className="flex gap-2.5 text-[13.5px] leading-relaxed text-muted">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-teal" aria-hidden="true" />
                        <span>{use}</span>
                      </li>
                    ))}
                  </ul>
                </Block>
              </Reveal>
            )}

            {product.cleaningInstructions && (
              <Reveal delay={500}>
                <Block title="Cleaning and sterilization">
                  <p className="text-[13.5px] leading-relaxed text-muted">{product.cleaningInstructions}</p>
                </Block>
              </Reveal>
            )}

            {faqs.length > 0 && (
              <Reveal delay={540}>
                <Block title="Questions">
                  <Faqs items={faqs} />
                </Block>
              </Reveal>
            )}

            <Reveal delay={580}>
              <Block title="Quality and delivery">
                <p className="text-[13.5px] leading-relaxed text-muted">
                  Genuine {product.manufacturer} stock, supplied by Future Medical as the authorized distributor in
                  Egypt. Compliance sheets and certificates of origin are available on request. Nationwide delivery
                  to hospitals and clinics, with payment terms confirmed by our sales team.
                </p>
              </Block>
            </Reveal>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-line bg-paper">
          <div className="page-x py-14 sm:py-16">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="label-teal">Related instruments</p>
                <h2 className="mt-2 font-display text-2xl tracking-[-0.02em] text-ink sm:text-3xl">
                  Same family, other sizes
                </h2>
              </div>
              <Link to="/products" className="link-sweep hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-teal sm:flex">
                All products
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
              {related.map((item, index) => (
                <ProductCard key={productId(item)} product={item} categories={state.categories} delay={index * 70} />
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="h-20 lg:hidden" aria-hidden="true" />

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-display text-[17px] leading-none text-ink">
              {hasPrice ? (
                <>
                  {formatPrice(amount)}
                  <span className="ml-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                    {product.price.currency}
                  </span>
                </>
              ) : (
                <span className="text-[14px]">Price on request</span>
              )}
            </p>
            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
              {site.whatsapp.display}
            </p>
          </div>
          <a
            href={whatsappLink(orderMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary flex-1 py-3"
          >
            <WhatsApp className="h-4 w-4" />
            Order on WhatsApp
          </a>
        </div>
      </div>
    </>
  );
}
