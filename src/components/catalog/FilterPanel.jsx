import { useState } from 'react';
import { Check, ChevronDown, Search, Close } from '../Icons';
import { cn } from '../../lib/cn';

function CheckRow({ checked, label, count, onChange }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className="group flex w-full items-center gap-3 py-2 text-left"
      aria-pressed={checked}
    >
      <span
        className={cn(
          'flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-sm border transition-all duration-200',
          checked
            ? 'border-teal bg-teal text-white'
            : 'border-line bg-paper text-transparent group-hover:border-teal/60',
        )}
      >
        <Check className="h-3 w-3" />
      </span>
      <span
        className={cn(
          'flex-1 text-[13.5px] leading-snug transition-colors',
          checked ? 'text-ink' : 'text-muted group-hover:text-ink',
        )}
      >
        {label}
      </span>
      <span className="font-mono text-[10px] text-muted/70">{String(count).padStart(2, '0')}</span>
    </button>
  );
}

function Group({ title, children, defaultOpen = true, hint }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="border-t border-line pt-4 first:border-t-0 first:pt-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between pb-2 text-left"
        aria-expanded={open}
      >
        <span className="label text-ink">{title}</span>
        <ChevronDown
          className={cn('h-4 w-4 text-muted transition-transform duration-300', open && 'rotate-180')}
        />
      </button>

      {hint && <p className="mb-1 text-[11px] leading-relaxed text-muted/80">{hint}</p>}

      <div className={cn('accordion-body', open && 'accordion-open')}>
        <div>
          <div className="pt-1">{children}</div>
        </div>
      </div>
    </section>
  );
}

export default function FilterPanel({
  filters,
  update,
  toggleIn,
  clear,
  search,
  setSearch,
  counts,
  categories,
  brands,
  resultCount,
  ready = true,
}) {
  const [showAllCats, setShowAllCats] = useState(false);
  const visibleCats = showAllCats ? categories : categories.slice(0, 6);
  const active = filters.brands.length + filters.cats.length + (filters.q ? 1 : 0);

  return (
    <div className="space-y-6">

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search instruments, SKU…"
          aria-label="Search products"
          className="w-full rounded-sm border border-line bg-porcelain py-2.5 pl-9 pr-9 text-[13.5px] text-ink placeholder:text-muted/60 focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal/30"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm p-1 text-muted transition-colors hover:text-ink"
            aria-label="Clear search"
          >
            <Close className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="flex items-center justify-between">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
          {active ? `${active} active` : 'No filters'}
        </p>
        <button
          type="button"
          onClick={clear}
          className={cn(
            'font-mono text-[10px] uppercase tracking-[0.16em] transition-colors',
            active ? 'text-teal hover:text-teal-deep' : 'cursor-default text-muted/40',
          )}
        >
          Clear all
        </button>
      </div>

      <Group title="Brand">
        {brands.map((brand) => (
          <CheckRow
            key={brand.id}
            checked={filters.brands.includes(brand.id)}
            label={brand.name}
            count={counts.brands[brand.id] || 0}
            onChange={() => toggleIn('brands', brand.id)}
          />
        ))}
      </Group>

      <Group title="Segment" hint="Grouped by product family — add as many as you need.">
        {visibleCats.map((category) => (
          <CheckRow
            key={category.id}
            checked={filters.cats.includes(category.id)}
            label={category.title}
            count={counts.cats[category.id] || 0}
            onChange={() => toggleIn('cats', category.id)}
          />
        ))}

        {categories.length > 6 && (
          <button
            type="button"
            onClick={() => setShowAllCats((value) => !value)}
            className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-teal hover:text-teal-deep"
          >
            {showAllCats ? 'Show less' : `Show all ${categories.length}`}
          </button>
        )}
      </Group>

      {ready && (
        <div className="border-t border-line pt-4">
          <p className="text-[11px] leading-relaxed text-muted">
            {resultCount} {resultCount === 1 ? 'product' : 'products'} match the current filters.
          </p>
        </div>
      )}
    </div>
  );
}
