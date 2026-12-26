import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getCategories, getProducts } from '../lib/api';
import { categoryId, categoryIndex, categoryName, priceAmount, productId } from '../lib/products';
import { applyFilters, sortProducts, readFilters, writeFilters, activeChips, countActive, sortOptions } from '../lib/filters';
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

export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [status, setStatus] = useState('loading');
  const [errorText, setErrorText] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    let alive = true;
    setStatus('loading');
    setErrorText('');
    Promise.all([getProducts(), getCategories().catch(() => [])])
      .then(([products, categoryList]) => {
        if (!alive) return;
        setItems(products);
        setCategories(categoryList);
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
  }, [attempt]);

  const filters = readFilters(params);
  const signature = params.toString();
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [signature]);

  const [search, setSearch] = useState(filters.q);
  useEffect(() => setSearch(filters.q), [filters.q]);
  useEffect(() => {
    if (search === filters.q) return;
    const timer = setTimeout(() => update({ q: search }), 250);
    return () => clearTimeout(timer);

  }, [search]);

  function update(patch) {
    setParams(writeFilters({ ...filters, ...patch }), { replace: true });
  }

  function toggleIn(key, value) {
    const current = filters[key];
    const next = current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
    update({ [key]: next });
  }

  function clearAll() {
    setSearch('');
    setParams(new URLSearchParams(), { replace: true });
  }

  const categoryNames = useMemo(() => categoryIndex(categories), [categories]);

  const results = useMemo(
    () => sortProducts(applyFilters(items, filters, categoryNames), filters.sort),

    [items, signature, categoryNames],
  );

  const manufacturers = useMemo(() => {
    const names = [...new Set(items.map((item) => item.manufacturer).filter(Boolean))].sort();
    return names.map((name) => ({ id: name, name }));
  }, [items]);

  const segments = useMemo(() => {
    const listed = categoryIndex(categories);
    const used = new Map();

    items.forEach((item) => {
      const id = categoryId(item);
      if (!id || used.has(id)) return;
      used.set(id, { id, name: (listed[id] && listed[id].name) || categoryName(item, listed) || id });
    });

    const ordered = categories
      .filter((category) => used.has(category._id))
      .map((category) => ({ id: category._id, name: category.name }));

    const unlisted = [...used.values()].filter((category) => !listed[category.id]);

    return [...ordered, ...unlisted];
  }, [items, categories]);

  const hasPrices = useMemo(() => items.some((item) => priceAmount(item) > 0), [items]);

  const counts = useMemo(() => {
    const forBrands = applyFilters(items, filters, categoryNames, 'brand');
    const forCats = applyFilters(items, filters, categoryNames, 'cat');

    return {
      brands: Object.fromEntries(
        manufacturers.map((brand) => [brand.id, forBrands.filter((item) => item.manufacturer === brand.id).length]),
      ),
      cats: Object.fromEntries(
        segments.map((category) => [
          category.id,
          forCats.filter((item) => categoryId(item) === category.id).length,
        ]),
      ),
    };
  }, [items, signature, manufacturers, segments, categoryNames]);

  const chips = activeChips(filters, { categories: segments, brands: manufacturers });
  const activeCount = countActive(filters);
  const availableSorts = hasPrices ? sortOptions : sortOptions.filter((option) => !option.id.startsWith('price'));

  const panelProps = {
    filters,
    update,
    toggleIn,
    clear: clearAll,
    search,
    setSearch,
    counts,
    categories: segments,
    brands: manufacturers,
    ready: status === 'ready',
    sortOptions: availableSorts,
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
                <p className="font-display text-3xl tracking-[-0.03em] text-ink">{items.length}</p>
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
              <FilterPanel {...panelProps} resultCount={results.length} />
            </div>
          </aside>

          <div className="min-w-0">

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <h2 className="sr-only">Product results</h2>
              <p className="flex items-baseline gap-2">
                <span className="font-display text-xl tracking-[-0.02em] text-ink">{results.length}</span>
                <span className="label">{results.length === 1 ? 'result' : 'results'}</span>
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

                <div className="relative">
                  <select
                    value={filters.sort}
                    onChange={(event) => update({ sort: event.target.value })}
                    aria-label="Sort products"
                    className="appearance-none rounded-sm border border-line bg-porcelain py-2 pl-3 pr-8 text-[12.5px] text-ink transition-colors hover:border-teal focus:border-teal focus:outline-none"
                  >
                    {availableSorts.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                </div>
              </div>
            </div>

            <div className="relative mt-4 lg:hidden">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search instruments, SKU…"
                aria-label="Search products"
                className="w-full rounded-sm border border-line bg-porcelain py-2.5 pl-9 pr-9 text-[13.5px] placeholder:text-muted/60 focus:border-teal focus:outline-none"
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
                      update({ q: '' });
                    } else if (chip.type === 'brand') {
                      update({ brands: filters.brands.filter((id) => id !== chip.value) });
                    } else if (chip.type === 'cat') {
                      update({ cats: filters.cats.filter((id) => id !== chip.value) });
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
                  <Button href={whatsappLink()} variant="primary">
                    <WhatsApp className="h-4 w-4" />
                    Ask on WhatsApp
                  </Button>
                </div>
              </div>
            )}

            {status === 'ready' && items.length === 0 && (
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

            {status === 'ready' && items.length > 0 && results.length > 0 && (
              <div key={signature} className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-3">
                {results.map((product, index) => (
                  <ProductCard
                    key={productId(product)}
                    product={product}
                    categories={categoryNames}
                    delay={Math.min(index, 8) * 45}
                  />
                ))}
              </div>
            )}

            {status === 'ready' && items.length > 0 && results.length === 0 && (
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
          </div>
        </div>
      </div>

      <FilterSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        resultCount={results.length}
        {...panelProps}
      />
    </>
  );
}
