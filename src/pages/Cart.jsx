import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import SafeImage from '../components/SafeImage';
import { Cart as CartIcon, Mail, Minus, Plus, Trash, WhatsApp } from '../components/Icons';
import { site, whatsappLink } from '../data/site';
import { useCart } from '../lib/cart';

function orderText(items) {
  return items.map((item) => `- ${item.name} (${item.reference}) x${item.quantity}`).join('\n');
}

function mailDraft(items) {
  const body = [
    'Hello Future Medical,',
    '',
    'I would like a quote for the following:',
    '',
    orderText(items),
    '',
    'Hospital / clinic:',
    'Contact number:',
  ].join('\n');
  return `mailto:${site.email}?subject=${encodeURIComponent('Quote request')}&body=${encodeURIComponent(body)}`;
}

export default function Cart() {
  const { items, count, setQuantity, remove, clear } = useCart();
  const empty = items.length === 0;

  return (
    <section className="relative overflow-hidden bg-porcelain">
      <Seo title="Your list | Future Medical" description="The instruments you have set aside for a quote." path="/cart" noindex />
      <div className="pointer-events-none absolute inset-0 chart-grid opacity-30" aria-hidden="true" />

      <div className="page-x relative py-10 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
          <div>
            <p className="label-teal">Your list</p>
            <h1 className="mt-2 font-display text-[2rem] leading-tight tracking-[-0.035em] text-ink sm:text-[2.6rem]">Cart</h1>
          </div>
          <div className="flex flex-col items-start gap-3 sm:items-end">
            {!empty && (
              <button
                type="button"
                onClick={clear}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-paper px-4 py-2.5 text-[13px] text-ink transition-colors hover:border-teal hover:text-teal"
              >
                <Trash className="h-4 w-4 text-teal" />
                Empty the cart
              </button>
            )}
            <p className="max-w-sm text-[13px] leading-relaxed text-muted">
              Every instrument is quoted per order, so the list becomes a request our team answers with price and
              availability.
            </p>
          </div>
        </div>

        {empty ? (
          <div className="mt-10 rounded border border-line bg-paper p-8 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-line text-teal">
              <CartIcon className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-display text-xl text-ink">Your cart is empty</h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
              Add instruments from the catalog and they wait here until you are ready to ask for a quote.
            </p>
            <Link to="/products" className="btn-primary mt-6">
              <span>Browse the products</span>
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
            <div className="rounded border border-line bg-paper">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3 border-b border-line p-4 last:border-b-0 sm:gap-4">
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-line bg-white sm:h-20 sm:w-20">
                    <SafeImage src={item.image} alt={item.name} className="h-full w-full object-contain p-1.5" fallback={<CartIcon className="h-5 w-5 text-teal/40" />} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] leading-snug text-ink">{item.name}</p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                      {item.reference}
                      {item.manufacturer ? ` · ${item.manufacturer}` : ''}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1 rounded-full border border-line px-1 py-1">
                        <button type="button" onClick={() => setQuantity(item.id, item.quantity - 1)} className="flex h-7 w-7 items-center justify-center rounded-full text-ink transition-colors hover:text-teal" aria-label={`One less ${item.name}`}>
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center font-mono text-[12px] text-ink">{item.quantity}</span>
                        <button type="button" onClick={() => setQuantity(item.id, item.quantity + 1)} className="flex h-7 w-7 items-center justify-center rounded-full text-ink transition-colors hover:text-teal" aria-label={`One more ${item.name}`}>
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button type="button" onClick={() => remove(item.id)} className="text-[12px] text-muted transition-colors hover:text-teal">
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{count} {count === 1 ? 'item' : 'items'}</span>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted/70">Quoted per order</span>
              </div>
            </div>

            <div className="rounded border border-line bg-paper p-5">
              <p className="label-teal">Request a quote</p>
              <h2 className="mt-2 font-display text-xl text-ink">Send the list to the team</h2>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                This is a request, not a placed order. We come back with price, availability and delivery for each
                line.
              </p>
              <div className="mt-4 rounded-sm border border-line bg-porcelain px-3 py-2.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">In this request</p>
                <ul className="mt-2 space-y-1 text-[12.5px] text-ink">
                  {items.map((item) => (
                    <li key={item.id} className="flex justify-between gap-3">
                      <span className="truncate">{item.name}</span>
                      <span className="shrink-0 font-mono text-[11px] text-muted">x{item.quantity}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 flex flex-col gap-2">
                <a href={mailDraft(items)} className="btn-primary w-full">
                  <Mail className="h-4 w-4" />
                  Email the list
                </a>
                <a
                  href={whatsappLink(`Hello Future Medical, I would like a quote for:\n${orderText(items)}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost w-full"
                >
                  <WhatsApp className="h-4 w-4" />
                  WhatsApp the list
                </a>
              </div>
              <p className="mt-3 text-[11.5px] leading-relaxed text-muted/80">
                The email opens in your mail app with the lines already written; send it from there.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
