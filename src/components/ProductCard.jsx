import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cart, Check, Scalpel, Star } from './Icons';
import SafeImage from './SafeImage';
import { categoryName, mainImage, productReference } from '../lib/products';
import { useCart } from '../lib/cart';
import { cn } from '../lib/cn';

export default function ProductCard({ product, delay = 0, className, categories }) {
  const image = mainImage(product);
  const category = categoryName(product, categories);
  const reference = productReference(product);
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return undefined;
    const timer = setTimeout(() => setAdded(false), 1800);
    return () => clearTimeout(timer);
  }, [added]);

  function handleAdd(event) {
    event.preventDefault();
    event.stopPropagation();
    add(product, 1);
    setAdded(true);
  }

  return (
    <div
      className={cn(
        'group card-in relative flex flex-col overflow-hidden rounded border border-line bg-paper shadow-plate transition-all duration-500 ease-soft hover:-translate-y-1 hover:border-teal/40 hover:shadow-lift',
        className,
      )}
      style={{ '--d': `${delay}ms` }}
    >
      <Link to={`/products/${encodeURIComponent(reference)}`} className="flex flex-1 flex-col">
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
                <span className="relative max-w-[75%] text-center font-mono text-[10px] uppercase leading-relaxed tracking-[0.18em] text-muted/60">
                  {category || 'Photo on request'}
                </span>
              </div>
            }
          />
        </div>

        <div className="flex flex-1 flex-col p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">{product.manufacturer}</p>
            <p className="flex items-center gap-1 font-mono text-[10px] text-muted">
              <Star className="h-3 w-3 text-teal-tint" />
              {reference}
            </p>
          </div>

          <h3 className="mt-2 font-display text-[15px] leading-snug text-ink transition-colors duration-300 group-hover:text-teal">
            {product.name}
          </h3>

          <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-muted">{product.shortDescription}</p>
        </div>
      </Link>

      <div className="flex items-center justify-between gap-2 px-4 pb-4">
        <span
          className={cn(
            'font-mono text-[10px] uppercase tracking-[0.14em] transition-colors duration-300',
            added ? 'text-teal' : 'text-muted',
          )}
          aria-live="polite"
        >
          {added ? 'Added' : 'Add to cart'}
        </span>
        <button
          type="button"
          onClick={handleAdd}
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-all duration-300 sm:h-9 sm:w-9',
            added
              ? 'border-teal bg-teal text-white'
              : 'border-line text-muted hover:border-teal hover:bg-teal hover:text-white',
          )}
          aria-label={added ? `${product.name} is in your cart` : `Add ${product.name} to cart`}
        >
          {added ? <Check className="h-4 w-4" /> : <Cart className="h-[18px] w-[18px]" />}
        </button>
      </div>

      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-teal transition-transform duration-500 ease-soft group-hover:scale-x-100" />
    </div>
  );
}
