import { Link } from 'react-router-dom';
import { ArrowUpRight, Scalpel, Star } from './Icons';
import SafeImage from './SafeImage';
import { formatPrice } from '../lib/format';
import { categoryName, hasPrice, mainImage, productReference } from '../lib/products';
import { cn } from '../lib/cn';

export default function ProductCard({ product, delay = 0, className, categories }) {
  const image = mainImage(product);
  const amount = product.price && product.price.amount;
  const priced = hasPrice(product);
  const category = categoryName(product, categories);
  const reference = productReference(product);

  return (
    <Link
      to={`/products/${encodeURIComponent(reference)}`}
      className={cn('group card-in relative flex flex-col overflow-hidden rounded border border-line bg-paper shadow-plate transition-all duration-500 ease-soft hover:-translate-y-1 hover:border-teal/40 hover:shadow-lift', className)}
      style={{ '--d': `${delay}ms` }}
    >

      <div className="relative aspect-square overflow-hidden border-b border-line bg-white">
        <SafeImage
          src={image && image.url}
          alt={image && image.alt ? image.alt : `${product.name} (${reference})`}
          loading="lazy"
          width="800"
          height="800"
          className="zoom-img h-full w-full object-contain p-3"
          fallback={
            <div className="relative flex h-full w-full flex-col items-center justify-center gap-4 bg-[#132b3d]">
              <div className="pointer-events-none absolute inset-0 chart-grid opacity-70" aria-hidden="true" />
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(0,180,204,0.18),transparent_62%)]"
                aria-hidden="true"
              />
              <Scalpel className="relative h-14 w-14 text-teal/35 transition-all duration-700 ease-soft group-hover:scale-110 group-hover:text-teal/60" />
              <span className="relative max-w-[75%] text-center font-mono text-[9px] uppercase leading-relaxed tracking-[0.18em] text-muted/60">
                {category || 'Photo on request'}
              </span>
            </div>
          }
        />

        <span className="absolute right-2 top-2 rounded-full bg-night/85 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white">
          {priced ? 'In stock' : 'On request'}
        </span>

        <span className="pointer-events-none absolute inset-x-3 bottom-3 flex translate-y-3 items-center justify-center gap-1.5 rounded-sm bg-paper/95 py-2 text-[11px] font-medium text-teal opacity-0 shadow-sm backdrop-blur transition-all duration-300 ease-soft group-hover:translate-y-0 group-hover:opacity-100">
          View product
          <ArrowUpRight className="h-3 w-3" />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">{product.manufacturer}</p>
          <p className="flex items-center gap-1 font-mono text-[10px] text-muted">
            <Star className="h-3 w-3 text-teal-tint" />
            {reference}
          </p>
        </div>

        <h3 className="mt-2 font-display text-[15px] leading-snug text-ink transition-colors duration-300 group-hover:text-teal">
          {product.name}
        </h3>

        <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-muted">{product.shortDescription}</p>

        <div className="mt-auto flex items-end justify-between pt-4">
          <p>
            {priced ? (
              <>
                <span className="font-display text-[19px] tracking-[-0.02em] text-ink">{formatPrice(amount)}</span>{' '}
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  {product.price.currency}
                </span>
              </>
            ) : (
              <span className="font-display text-[15px] tracking-[-0.01em] text-ink">Price on request</span>
            )}
          </p>
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition-all duration-300 group-hover:border-teal group-hover:bg-teal group-hover:text-white">
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>

      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-teal transition-transform duration-500 ease-soft group-hover:scale-x-100" />
    </Link>
  );
}
