import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { countProducts, getCategories, getProductPage } from '../lib/api';
import { productId } from '../lib/products';
import { readFilters, writeFilters, activeChips, countActive } from '../lib/filters';
import { brands as brandData } from '../data/brands';
import ProductCard from '../components/ProductCard';
import FilterPanel from '../components/catalog/FilterPanel';
import FilterSheet from '../components/catalog/FilterSheet';
import ActiveFilters from '../components/catalog/ActiveFilters';
import Reveal from '../components/Reveal';
import SplitWords from '../components/SplitWords';
import { ChevronDown, Search, Sliders, Close, Scalpel, WhatsApp } from '../components/Icons';
import { whatsappLink } from '../data/site';
import Button from '../components/Button';
import Seo from '../components/Seo';
import { pageSeo } from '../data/seo';
import { cn } from '../lib/cn';

const PAGE_SIZE = 20;

const brandOptions = brandData.map((brand) => ({ id: brand.manufacturer || brand.name, name: brand.name }));

function pageNumbers(current, total) {
  const list = [];
  for (let number = 1; number <= total; number += 1) {
    if (number === 1 || number === total || Math.abs(number - current) <= 1) list.push(number);
    else if (list[list.length - 1] !== '…') list.push('…');
  }
  return list;
}

export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [current, setCurrent] = useState(1);
  const [categories, setCategories] = useState([]);
  const [counts, setCounts] = useState({ brands: {}, cats: {} });
  const [status, setStatus] = useState('loading');
  const [errorText, setErrorText] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const resultsTop = useRef(null);

  const filters = readFilters(params);
  const signature = params.toString();
  const brand = filters.brands[0] || '';
  const cat = filters.cats[0] || '';

  const [search, setSearch] = useState(filters.q);
  useEffect(() => setSearch(filters.q), [filters.q]);
  useEffect(() => {
    if (search === filters.q) return undefined;
    const timer = setTimeout(() => update({ q: search, page: 1 }), 250);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let alive = true;
    setStatus('loading');
    setErrorText('');

    getProductPage({ page: filters.page, limit: PAGE_SIZE, search: filters.q, manufacturer: brand, category: cat })
      .then((result) => {
        if (!alive) return;
        setItems(result.items);
        setTotal(result.total);
        setPages(result.totalPages);
        setCurrent(result.currentPage);
        setStatus('ready');
      })
      .catch((error) => {
        if (!alive) return;
        setErrorText(error.message);
        setStatus('error');
      });

    return () => {
      alive = false;
    };
  }, [signature, attempt]);

  useEffect(() => {
    let alive = true;
    getCategories()
      .then((list) => {
        if (alive) setCategories(list.map((category) => ({ id: category._id, name: category.name })));
      })
      .catch(() => {});

    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    Promise.all([
      ...brandOptions.map((option) => countProducts({ search: filters.q, category: cat, manufacturer: option.id })),
      ...categories.map((option) => countProducts({ search: filters.q, manufacturer: brand, category: option.id })),
    ])
      .then((totals) => {
        if (!alive) return;
        const brandCounts = {};
        const catCounts = {};
        brandOptions.forEach((option, index) => {
          brandCounts[option.id] = totals[index] || 0;
        });
        categories.forEach((option, index) => {
          catCounts[option.id] = totals[brandOptions.length + index] || 0;
        });
        setCounts({ brands: brandCounts, cats: catCounts });
      })
      .catch(() => {});

    return () => {
      alive = false;
    };
  }, [filters.q, brand, cat, categories.length]);

  function update(patch) {
    setParams(writeFilters({ ...filters, ...patch }), { replace: true });
  }

  function pick(key, value) {
    update({ [key]: filters[key][0] === value ? [] : [value], page: 1 });
  }

  function goTo(number) {
    if (number === current) return;
    update({ page: number });
    requestAnimationFrame(() => {
      if (!resultsTop.current) return;
      const header = document.querySelector('header');
      const offset = (header ? header.getBoundingClientRect().height : 0) + 16;
      window.scrollTo({ top: Math.max(resultsTop.current.getBoundingClientRect().top + window.scrollY - offset, 0), behavior: 'smooth' });
    });
  }

  function clearAll() {
    setSearch('');
    setParams(new URLSearchParams(), { replace: true });
  }

  const segments = useMemo(() => categories.filter((option) => (counts.cats[option.id] || 0) > 0), [categories, counts]);

  const chips = activeChips(filters, { categories, brands: brandOptions });
  const activeCount = countActive(filters);
  const start = total === 0 ? 0 : (current - 1) * PAGE_SIZE + 1;
  const end = Math.min(current * PAGE_SIZE, total);

  const panelProps = {
    filters,
    update,
    pick,
    clear: clearAll,
    search,
    setSearch,
    counts,
    categories,
    brands: brandOptions,
    ready: status === 'ready',
  };

  return (
    <>
      <Seo
        title={pageSeo.catalog.title}
        description={pageSeo.catalog.description}
        path={pageSeo.catalog.path}
      />

      <header className="relative overflow-hidden border-b border-line bg-paper">
        <div className="pointer-events-none absolute inset-0 chart-grid opacity-70" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-teal-soft blur-3xl" aria-hidden="true" />

        <div className="page-x relative py-10 sm:py-12">
          <Reveal as="p" className="label mb-4">
            Products
          </Reveal>

          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <SplitWords as="h1" text="Every instrument we supply" className="display-lg max-w-xl text-ink" />
              <Reveal as="p" delay={160} className="mt-4 max-w-xl text-[14px] leading-relaxed text-muted sm:text-[15px]">
                Filter by brand and segment. Every instrument is quoted per order, and the final price is
                confirmed with our team on WhatsApp.
              </Reveal>
            </div>

            <Reveal delay={220} className="flex items-center gap-6">
              <div>
                <p className="font-display text-3xl tracking-[-0.03em] text-ink">{total}</p>
                <p className="label mt-1">Products</p>
              </div>
              <span className="h-10 w-px bg-line" aria-hidden="true" />
              <div>
                <p className="font-display text-3xl tracking-[-0.03em] text-ink">{segments.length}</p>
                <p className="label mt-1">Segments</p>
              </div>
            </Reveal>
          </div>
        </div>
      </header>

      <div className="page-x py-8 lg:py-12">
        <div className="grid gap-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12">

          <aside className="hidden lg:block">
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-2 no-scrollbar">
              <FilterPanel {...panelProps} resultCount={total} />
            </div>
          </aside>

          <div className="min-w-0" ref={resultsTop}>

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <h2 className="sr-only">Product results</h2>
              <p className="flex items-baseline gap-2">
                <span className="font-display text-xl tracking-[-0.02em] text-ink">{total}</span>
                <span className="label">{total === 1 ? 'result' : 'results'}</span>
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSheetOpen(true)}
                  className="flex items-center gap-2 rounded-sm border border-line bg-porcelain px-3 py-2 text-[12.5px] text-ink transition-colors hover:border-teal hover:text-teal lg:hidden"
                >
                  <Sliders className="h-4 w-4" />
                  Filters
                  {activeCount > 0 && (
                    <span className="ml-0.5 rounded-sm bg-teal px-1.5 py-0.5 font-mono text-[9px] text-white">
                      {activeCount}
                    </span>
                  )}
                </button>
              </div>
            </div>

            <div className="relative mt-4 lg:hidden">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search products"
                className="w-full rounded-sm border border-line bg-porcelain py-2.5 pl-9 pr-9 text-[13.5px] :text-muted/60 focus:border-teal focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted"
                  aria-label="Clear search"
                >
                  <Close className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {chips.length > 0 && (
              <div className="mt-4">
                <ActiveFilters
                  chips={chips}
                  onRemove={(chip) => {
                    if (chip.type === 'q') {
                      setSearch('');
                      update({ q: '', page: 1 });
                    } else if (chip.type === 'brand') {
                      update({ brands: [], page: 1 });
                    } else if (chip.type === 'cat') {
                      update({ cats: [], page: 1 });
                    }
                  }}
                  onClear={clearAll}
                />
              </div>
            )}

            {status === 'loading' && (
              <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-3" aria-busy="true" aria-live="polite">
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <div key={index} className="overflow-hidden rounded border border-line bg-paper">
                    <div className="aspect-square animate-pulse bg-line/30" />
                    <div className="space-y-2 p-4">
                      <div className="h-2.5 w-1/3 animate-pulse rounded bg-line/40" />
                      <div className="h-3.5 w-4/5 animate-pulse rounded bg-line/40" />
                      <div className="h-2.5 w-2/3 animate-pulse rounded bg-line/30" />
                    </div>
                  </div>
                ))}
                <p className="sr-only">Loading the catalog from the server</p>
              </div>
            )}

            {status === 'error' && (
              <div className="mt-10 flex flex-col items-center justify-center rounded border border-dashed border-line bg-paper px-6 py-16 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-sm bg-teal-soft text-teal">
                  <Close className="h-5 w-5" />
                </span>
                <p className="mt-4 font-display text-xl text-ink">The catalog did not load</p>
                <p className="mt-2 max-w-sm text-[13.5px] leading-relaxed text-muted">
                  Our server did not answer. Nothing is being shown from a saved copy, so try again in a
                  moment, or ask us on WhatsApp and we will send what you need.
                </p>
                <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted/70">{errorText}</p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button type="button" onClick={() => setAttempt((value) => value + 1)} className="btn-ghost">
                    Try again
                  </button>
                </div>
              </div>
            )}

            {status === 'ready' && total === 0 && !filters.q && !brand && !cat && (
              <div className="mt-10 flex flex-col items-center justify-center rounded border border-dashed border-line bg-paper px-6 py-16 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-sm bg-teal-soft text-teal">
                  <Scalpel className="h-5 w-5" />
                </span>
                <p className="mt-4 font-display text-xl text-ink">The catalog is empty</p>
                <p className="mt-2 max-w-sm text-[13.5px] leading-relaxed text-muted">
                  The server answered but has no products in it yet. Ask us on WhatsApp and we will send
                  the current list.
                </p>
                <Button href={whatsappLink()} variant="primary" className="mt-6">
                  <WhatsApp className="h-4 w-4" />
                  Ask on WhatsApp
                </Button>
              </div>
            )}

            {status === 'ready' && total > 0 && (
              <div key={signature} className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-3">
                {items.map((product, index) => (
                  <ProductCard
                    key={productId(product)}
                    product={product}
                    categories={{}}
                    delay={Math.min(index, 8) * 45}
                  />
                ))}
              </div>
            )}

            {status === 'ready' && total === 0 && (filters.q || brand || cat) && (
              <div className="mt-10 flex flex-col items-center justify-center rounded border border-dashed border-line bg-paper px-6 py-16 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-sm bg-teal-soft text-teal">
                  <Search className="h-5 w-5" />
                </span>
                <p className="mt-4 font-display text-xl text-ink">Nothing matches those filters</p>
                <p className="mt-2 max-w-sm text-[13.5px] leading-relaxed text-muted">
                  Try removing a filter, or ask us directly, we may still be able to source it.
                </p>
                <button type="button" onClick={clearAll} className="btn-ghost mt-6">
                  Clear all filters
                </button>
              </div>
            )}

            {status === 'ready' && total > 0 && (
              <div className="mt-8 flex flex-col items-center gap-4 border-t border-line pt-6 sm:flex-row sm:justify-between">
                <p className="text-[12.5px] text-muted">
                  Showing {start}–{end} of {total} products
                </p>

                <nav className="flex items-center gap-1.5" aria-label="Pagination">
                  <button
                    type="button"
                    onClick={() => goTo(current - 1)}
                    disabled={current <= 1}
                    className="rounded-sm border border-line px-3 py-2 text-[12.5px] text-ink transition-colors hover:border-teal hover:text-teal disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <span className="px-2 text-[12.5px] text-muted sm:hidden">
                    Page {current} of {pages}
                  </span>

                  <div className="hidden items-center gap-1 sm:flex">
                    {pageNumbers(current, pages).map((number, index) =>
                      number === '…' ? (
                        <span key={`gap-${index}`} className="px-1 font-mono text-[12px] text-muted">
                          …
                        </span>
                      ) : (
                        <button
                          key={number}
                          type="button"
                          onClick={() => goTo(number)}
                          aria-current={number === current ? 'page' : undefined}
                          className={cn(
                            'h-9 min-w-[36px] rounded-sm border px-2 font-mono text-[12.5px] transition-colors',
                            number === current
                              ? 'border-teal bg-teal text-white'
                              : 'border-line text-ink hover:border-teal hover:text-teal',
                          )}
                        >
                          {number}
                        </button>
                      ),
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => goTo(current + 1)}
                    disabled={current >= pages}
                    className="rounded-sm border border-line px-3 py-2 text-[12.5px] text-ink transition-colors hover:border-teal hover:text-teal disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </nav>
              </div>
            )}
          </div>
        </div>
      </div>

      <FilterSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        resultCount={total}
        {...panelProps}
      />
    </>
  );
}
