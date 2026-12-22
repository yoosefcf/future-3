import { useEffect, useState } from 'react';
import { catalogs } from '../data/catalogs';
import { pageSeo } from '../data/seo';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/Reveal';
import Button from '../components/Button';
import Seo from '../components/Seo';
import SafeImage from '../components/SafeImage';
import { Check, Download, Grid, Shield } from '../components/Icons';
import { cn } from '../lib/cn';

function formatSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return null;
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function Catalogues() {
  const [state, setState] = useState({ status: 'loading', items: [] });

  useEffect(() => {
    let alive = true;

    Promise.all(
      catalogs.map(async (catalog) => {
        try {
          const response = await fetch(catalog.file, { method: 'HEAD' });
          if (!response.ok) return null;
          const length = Number(response.headers.get('content-length'));
          const type = response.headers.get('content-type') || '';
          if (type && !type.toLowerCase().includes('pdf')) return null;
          return { ...catalog, size: formatSize(length) };
        } catch {
          return null;
        }
      }),
    ).then((results) => {
      if (!alive) return;
      setState({ status: 'ready', items: results.filter(Boolean) });
    });

    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      <Seo
        title={pageSeo.catalogues.title}
        description={pageSeo.catalogues.description}
        path={pageSeo.catalogues.path}
      />

      <PageHeader
        index="06"
        eyebrow="Official product catalogs"
        title="The full portfolios, as PDF."
        lede="Download or browse the complete product catalogues of the manufacturers we represent, with the technical detail our hospital customers ask for."
      />

      <section className="page-x py-14 sm:py-20">
        {state.status === 'loading' && (
          <div className="space-y-3.5" aria-busy="true" aria-live="polite">
            {[0, 1, 2, 3].map((index) => (
              <div key={index} className="rounded border border-line bg-paper p-6">
                <div className="flex gap-5">
                  <div className="h-24 w-40 shrink-0 animate-pulse rounded bg-line/30" />
                  <div className="flex-1 space-y-3">
                    <div className="h-2.5 w-32 animate-pulse rounded bg-line/40" />
                    <div className="h-5 w-2/3 animate-pulse rounded bg-line/40" />
                    <div className="h-3 w-full animate-pulse rounded bg-line/30" />
                  </div>
                </div>
              </div>
            ))}
            <p className="sr-only">Checking which catalogues are available</p>
          </div>
        )}

        {state.status === 'ready' && state.items.length === 0 && (
          <div className="rounded border border-dashed border-line bg-paper px-6 py-16 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-sm bg-teal-soft text-teal">
              <Download className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-display text-xl text-ink">The catalogues are being added</h2>
            <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-muted">
              The PDF files are not on the site yet. Ask us on WhatsApp or email and we will send the catalogue you
              need straight away.
            </p>
            <Button href="mailto:info@future-medicale.com" variant="ghost" className="mt-6">
              Email us for a catalogue
            </Button>
          </div>
        )}

        {state.status === 'ready' && state.items.length > 0 && (
          <div className="space-y-3.5">
            {state.items.map((catalog, index) => (
              <Reveal key={catalog.id} delay={index * 60}>
                <article className="group overflow-hidden rounded border border-line bg-paper transition-colors duration-500 ease-soft hover:border-teal/40">
                  <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-start">
                    <span
                      className={cn(
                        'flex h-24 w-40 shrink-0 items-center justify-center rounded-sm border border-line p-3',
                        catalog.logoOnDark ? 'bg-[#0b1b2b]' : 'bg-white',
                      )}
                    >
                      <SafeImage
                        src={catalog.logo}
                        alt={catalog.brand}
                        className="max-h-full max-w-full object-contain"
                        fallback={
                          <span className="text-center font-display text-[13px] leading-tight text-ink">
                            {catalog.brand}
                          </span>
                        }
                      />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-teal">{catalog.brand}</p>
                        <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                          {catalog.country}
                        </span>
                      </div>
                      <h2 className="mt-2 font-display text-[22px] leading-snug tracking-[-0.02em] text-ink">
                        {catalog.title}
                      </h2>
                      <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-muted">{catalog.description}</p>
                    </div>
                  </div>

                  <div className="grid gap-6 border-t border-line px-6 py-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-center">
                    <div>
                      <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink">
                        <Grid className="h-3.5 w-3.5 text-teal" />
                        Catalogue highlights
                      </p>
                      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                        {catalog.highlights.map((highlight) => (
                          <li key={highlight} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-muted">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal/70" />
                            <span>{highlight}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="lg:text-right">
                      <p className="text-[12px] leading-relaxed text-muted">
                        Download the complete official PDF document, at full resolution.
                      </p>
                      <a
                        href={catalog.file}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary mt-3 w-full justify-center py-3 text-[13px] lg:w-auto"
                        download
                      >
                        <Download className="h-4 w-4" />
                        Download full PDF
                      </a>
                      <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                        PDF{catalog.size ? ` · ${catalog.size}` : ''}
                      </p>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}

            <p className="mt-8 flex items-center justify-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              <Shield className="h-3.5 w-3.5 text-teal/70" />
              Manufacturer documentation, supplied by Future Medical
            </p>
          </div>
        )}
      </section>
    </>
  );
}
