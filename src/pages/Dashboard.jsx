import { useEffect, useMemo, useState } from 'react';
import { adminCreateProduct, adminDeleteProduct, adminListProducts, adminUpdateProduct, adminUploadImage } from '../lib/api';
import { formatPrice } from '../lib/format';
import Seo from '../components/Seo';
import { pageSeo } from '../data/seo';
import { Check, Close, Plus, Scalpel, Search } from '../components/Icons';

const emptyForm = {
  name: '',
  reference: '',
  manufacturer: 'Trimed',
  manufacturerRef: '',
  family: '',
  category: '',
  amount: '',
  currency: 'USD',
  isOnRequest: true,
  availability: 'From stock or sourced to specification',
  shortDescription: '',
  features: '',
  clinicalUses: '',
  cleaningInstructions: '',
  specRef: '',
  diameter: '',
  length: '',
  tip: '',
  connection: '',
  use: '',
  material: '',
  reprocessing: '',
  barcode: '',
  images: '',
};

const inputClass =
  'mt-1.5 w-full rounded-sm border border-line bg-porcelain px-3 py-2 text-[13.5px] text-ink placeholder:text-muted/50 focus:border-teal focus:outline-none';

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-muted/80">{hint}</span>}
    </label>
  );
}

const parseImages = (text) =>
  String(text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [url, viewType, alt] = line.split('|').map((part) => (part || '').trim());
      return { url, viewType: viewType || 'gallery', alt: alt || '' };
    });

const formatImages = (images) =>
  (images || []).map((image) => [image.url, image.viewType || 'gallery', image.alt || ''].join(' | ')).join('\n');

const lines = (text) =>
  String(text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [status, setStatus] = useState({ kind: 'idle', text: '' });
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let alive = true;
    adminListProducts()
      .then((list) => alive && setItems(list))
      .catch((error) => alive && setStatus({ kind: 'error', text: error.message }));
    return () => {
      alive = false;
    };
  }, []);

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return items;
    return items.filter((product) =>
      `${product.name} ${product.reference} ${product.manufacturer} ${product.family}`
        .toLowerCase()
        .includes(text),
    );
  }, [items, query]);

  function setField(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  }

  function startNew() {
    setForm(emptyForm);
    setEditingId(null);
    setStatus({ kind: 'idle', text: '' });
  }

  function startEdit(product) {
    setForm({
      name: product.name || '',
      reference: product.reference || '',
      manufacturer: product.manufacturer || '',
      manufacturerRef: product.manufacturerRef || '',
      family: product.family || '',
      category: (product.category || []).join(' > '),
      amount: product.price && product.price.amount !== null ? String(product.price.amount) : '',
      currency: (product.price && product.price.currency) || 'USD',
      isOnRequest: !product.price || product.price.isOnRequest !== false,
      availability: product.availability || '',
      shortDescription: product.shortDescription || '',
      features: (product.features || []).join('\n'),
      clinicalUses: (product.clinicalUses || []).join('\n'),
      cleaningInstructions: product.cleaningInstructions || '',
      specRef: (product.specifications && product.specifications.ref) || '',
      diameter: (product.specifications && product.specifications.diameter) || '',
      length: (product.specifications && product.specifications.length) || '',
      tip: (product.specifications && product.specifications.tip) || '',
      connection: (product.specifications && product.specifications.connection) || '',
      use: (product.specifications && product.specifications.use) || '',
      material: (product.specifications && product.specifications.material) || '',
      reprocessing: (product.specifications && product.specifications.reprocessing) || '',
      barcode: (product.specifications && product.specifications.barcode) || '',
      images: formatImages(product.images),
    });
    setEditingId(product.id);
    setStatus({ kind: 'idle', text: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setStatus({ kind: 'saving', text: 'Saving…' });

    const payload = {
      name: form.name,
      reference: form.reference,
      manufacturer: form.manufacturer,
      manufacturerRef: form.manufacturerRef,
      family: form.family,
      category: form.category,
      price: {
        amount: form.amount === '' ? null : Number(form.amount),
        currency: form.currency,
        isOnRequest: form.isOnRequest,
      },
      availability: form.availability,
      shortDescription: form.shortDescription,
      features: lines(form.features),
      clinicalUses: lines(form.clinicalUses),
      cleaningInstructions: form.cleaningInstructions,
      specifications: {
        ref: form.specRef,
        diameter: form.diameter,
        length: form.length,
        tip: form.tip,
        connection: form.connection,
        use: form.use,
        material: form.material,
        reprocessing: form.reprocessing,
        barcode: form.barcode,
      },
      images: parseImages(form.images),
    };

    try {
      const saved = editingId ? await adminUpdateProduct(editingId, payload) : await adminCreateProduct(payload);
      const fresh = await adminListProducts();
      setItems(fresh);
      setStatus({ kind: 'saved', text: editingId ? 'Changes saved' : 'Product added' });
      if (!editingId && saved && saved.id) setEditingId(saved.id);
    } catch (error) {
      setStatus({ kind: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  async function uploadFile(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    setUploading(true);
    setStatus({ kind: 'saving', text: 'Uploading…' });

    try {
      const result = await adminUploadImage(file);
      setForm((current) => {
        const list = parseImages(current.images);
        const viewType = list.length === 0 ? 'main' : list.length === 1 ? 'hero' : list.length === 2 ? 'detail' : 'features';
        const next = [...list, { url: result.url, viewType, alt: current.name }];
        return { ...current, images: formatImages(next) };
      });
      setStatus({ kind: 'saved', text: 'Image uploaded' });
    } catch (error) {
      setStatus({ kind: 'error', text: error.message });
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  async function remove(product) {
    if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`)) return;
    setBusy(true);
    try {
      await adminDeleteProduct(product.id);
      const fresh = await adminListProducts();
      setItems(fresh);
      setStatus({ kind: 'saved', text: 'Product deleted' });
    } catch (error) {
      setStatus({ kind: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="page-x py-10 lg:py-14">
      <Seo
        title={pageSeo.dashboard.title}
        description={pageSeo.dashboard.description}
        path={pageSeo.dashboard.path}
        noindex
      />

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="label-teal">Dashboard</p>
          <h1 className="mt-2 font-display text-3xl tracking-[-0.03em] text-ink">Products</h1>
        </div>
        <div className="flex items-center gap-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{items.length} in the database</p>
          <button type="button" onClick={startNew} className="btn-ghost">
            <Plus className="h-4 w-4" />
            New product
          </button>
        </div>
      </div>

      {status.kind !== 'idle' && (
        <p
          className={`mt-4 rounded-sm border px-3 py-2 text-[12.5px] ${
            status.kind === 'error' ? 'border-sand/40 bg-sand/10 text-sand' : 'border-teal/30 bg-teal/10 text-teal'
          }`}
        >
          {status.text}
        </p>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, reference, manufacturer…"
              aria-label="Search products"
              className="w-full rounded-sm border border-line bg-porcelain py-2.5 pl-9 pr-3 text-[13.5px] text-ink placeholder:text-muted/60 focus:border-teal focus:outline-none"
            />
          </div>

          <div className="mt-4 divide-y divide-line border-y border-line">
            {visible.map((product) => {
              const image = (product.images || [])[0];
              return (
                <div key={product.id} className="flex items-center gap-3 py-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-line bg-white">
                    {image ? (
                      <img src={image.url} alt={image.alt || product.name} className="h-full w-full object-contain p-1" />
                    ) : (
                      <Scalpel className="h-4 w-4 text-teal/40" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] text-ink">{product.name}</p>
                    <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                      {product.reference} · {product.manufacturer} ·{' '}
                      {product.price && product.price.amount > 0 ? formatPrice(product.price.amount) : 'on request'}
                    </p>
                  </div>
                  <button type="button" onClick={() => startEdit(product)} className="btn-ghost px-3 py-1.5 text-[12px]">
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(product)}
                    className="rounded-sm border border-line p-1.5 text-muted transition-colors hover:border-sand hover:text-sand"
                    aria-label={`Delete ${product.name}`}
                  >
                    <Close className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}

            {visible.length === 0 && (
              <p className="py-8 text-center text-[13px] text-muted">
                {items.length === 0 ? 'No products in the database yet.' : 'Nothing matches that search.'}
              </p>
            )}
          </div>
        </div>

        <form onSubmit={save} className="rounded border border-line bg-paper p-5">
          <div className="flex items-center justify-between">
            <p className="label text-ink">{editingId ? 'Edit product' : 'New product'}</p>
            {editingId && (
              <button type="button" onClick={startNew} className="font-mono text-[10px] uppercase tracking-[0.14em] text-teal">
                Cancel
              </button>
            )}
          </div>

          <div className="mt-4 space-y-4">
            <Field label="Name">
              <input name="name" value={form.name} onChange={setField} className={inputClass} required />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Reference">
                <input name="reference" value={form.reference} onChange={setField} className={inputClass} required />
              </Field>
              <Field label="Manufacturer">
                <input name="manufacturer" value={form.manufacturer} onChange={setField} className={inputClass} required />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Manufacturer ref">
                <input name="manufacturerRef" value={form.manufacturerRef} onChange={setField} className={inputClass} />
              </Field>
              <Field label="Family">
                <input name="family" value={form.family} onChange={setField} className={inputClass} />
              </Field>
            </div>

            <Field label="Category path" hint="Separate levels with >">
              <input name="category" value={form.category} onChange={setField} placeholder="Plastic > Body Contouring > Liposuction" className={inputClass} />
            </Field>

            <div className="grid grid-cols-3 gap-3">
              <Field label="Price">
                <input name="amount" value={form.amount} onChange={setField} placeholder="0" className={inputClass} />
              </Field>
              <Field label="Currency">
                <input name="currency" value={form.currency} onChange={setField} className={inputClass} />
              </Field>
              <label className="flex items-end gap-2 pb-2 text-[12.5px] text-ink">
                <input type="checkbox" name="isOnRequest" checked={form.isOnRequest} onChange={setField} className="h-4 w-4 accent-teal" />
                On request
              </label>
            </div>

            <Field label="Availability">
              <input name="availability" value={form.availability} onChange={setField} className={inputClass} />
            </Field>

            <Field label="Short description">
              <textarea name="shortDescription" value={form.shortDescription} onChange={setField} rows={2} className={`${inputClass} resize-none`} />
            </Field>

            <Field label="Features" hint="One per line">
              <textarea name="features" value={form.features} onChange={setField} rows={3} className={`${inputClass} resize-none`} />
            </Field>

            <Field label="Clinical uses" hint="One per line">
              <textarea name="clinicalUses" value={form.clinicalUses} onChange={setField} rows={3} className={`${inputClass} resize-none`} />
            </Field>

            <Field label="Cleaning instructions">
              <textarea name="cleaningInstructions" value={form.cleaningInstructions} onChange={setField} rows={3} className={`${inputClass} resize-none`} />
            </Field>

            <div>
              <p className="label">Specifications</p>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {[
                  ['specRef', 'Ref'],
                  ['diameter', 'Diameter'],
                  ['length', 'Length'],
                  ['tip', 'Tip'],
                  ['connection', 'Connection'],
                  ['use', 'Use'],
                  ['material', 'Material'],
                  ['reprocessing', 'Reprocessing'],
                  ['barcode', 'Barcode'],
                ].map(([name, label]) => (
                  <input
                    key={name}
                    name={name}
                    value={form[name]}
                    onChange={setField}
                    placeholder={label}
                    aria-label={label}
                    className={`${inputClass} mt-0`}
                  />
                ))}
              </div>
            </div>

            <Field label="Images" hint="One per line: url | viewType (main, hero, detail, features, gallery) | alt text">
              <textarea name="images" value={form.images} onChange={setField} rows={4} className={`${inputClass} resize-none`} />
            </Field>

            <div className="flex items-center gap-3">
              <label htmlFor="image-upload" className={`btn-ghost cursor-pointer text-[12.5px] ${uploading ? 'opacity-60' : ''}`}>
                {uploading ? 'Uploading…' : 'Upload image'}
              </label>
              <input
                id="image-upload"
                name="file"
                type="file"
                accept="image/*"
                onChange={uploadFile}
                disabled={uploading}
                className="sr-only"
              />
              <span className="text-[11px] text-muted">JPG, PNG or WebP up to 6 MB</span>
            </div>

            <button type="submit" disabled={busy} className="btn-primary w-full py-3">
              <Check className="h-4 w-4" />
              {editingId ? 'Save changes' : 'Add product'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
