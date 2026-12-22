import { useEffect, useMemo, useState } from 'react';
import { createProduct, deleteProduct, getCategories, getProducts, updateProduct } from '../lib/api';
import { categoryId, categoryName, productId } from '../lib/products';
import { formatPrice } from '../lib/format';
import Seo from '../components/Seo';
import SafeImage from '../components/SafeImage';
import { pageSeo } from '../data/seo';
import { Check, Close, Plus, Scalpel, Search } from '../components/Icons';

const MAX_FILES = 10;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const DEFAULT_AVAILABILITY = 'From stock or sourced to specification';

const emptyForm = {
  name: '',
  reference: '',
  manufacturer: '',
  manufacturerRef: '',
  family: '',
  category: '',
  amount: '',
  currency: 'USD',
  isOnRequest: true,
  availability: DEFAULT_AVAILABILITY,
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

const lines = (text) =>
  String(text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

const specFields = [
  ['specRef', 'Ref'],
  ['diameter', 'Diameter'],
  ['length', 'Length'],
  ['tip', 'Tip'],
  ['connection', 'Connection'],
  ['use', 'Use'],
  ['material', 'Material'],
  ['reprocessing', 'Reprocessing'],
  ['barcode', 'Barcode'],
];

function formFromProduct(product) {
  const price = product.price || {};
  const specs = product.specifications || {};

  return {
    name: product.name || '',
    reference: product.reference || '',
    manufacturer: product.manufacturer || '',
    manufacturerRef: product.manufacturerRef || '',
    family: product.family || '',
    category: categoryId(product),
    amount: price.amount === null || price.amount === undefined ? '' : String(price.amount),
    currency: price.currency || 'USD',
    isOnRequest: price.isOnRequest !== false,
    availability: product.availability || '',
    shortDescription: product.shortDescription || '',
    features: (product.features || []).join('\n'),
    clinicalUses: (product.clinicalUses || []).join('\n'),
    cleaningInstructions: product.cleaningInstructions || '',
    specRef: specs.ref || '',
    diameter: specs.diameter || '',
    length: specs.length || '',
    tip: specs.tip || '',
    connection: specs.connection || '',
    use: specs.use || '',
    material: specs.material || '',
    reprocessing: specs.reprocessing || '',
    barcode: specs.barcode || '',
  };
}

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoriesFailed, setCategoriesFailed] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState('');
  const [images, setImages] = useState([]);
  const [removals, setRemovals] = useState([]);
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState({ kind: 'idle', text: '' });
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let alive = true;

    getProducts()
      .then((products) => {
        if (alive) setItems(products);
      })
      .catch((error) => {
        if (alive) setStatus({ kind: 'error', text: error.message });
      });

    getCategories()
      .then((categoryList) => {
        if (alive) setCategories(categoryList);
      })
      .catch(() => {
        if (alive) setCategoriesFailed(true);
      });

    return () => {
      alive = false;
    };
  }, []);

  const previews = useMemo(() => files.map((file) => ({ file, url: URL.createObjectURL(file) })), [files]);

  useEffect(() => () => previews.forEach((preview) => URL.revokeObjectURL(preview.url)), [previews]);

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return items;
    return items.filter((product) =>
      `${product.name} ${product.reference} ${product.manufacturer} ${product.family} ${categoryName(product)}`
        .toLowerCase()
        .includes(text),
    );
  }, [items, query]);

  const categoryOptions = useMemo(() => {
    const options = categories.map((category) => ({ id: category._id, name: category.name }));
    if (form.category && !options.some((option) => option.id === form.category)) {
      const current = items.find((product) => categoryId(product) === form.category);
      options.push({ id: form.category, name: categoryName(current) || form.category });
    }
    return options;
  }, [categories, form.category, items]);

  function setField(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  }

  function startNew() {
    setForm(emptyForm);
    setEditingId('');
    setImages([]);
    setRemovals([]);
    setFiles([]);
    setStatus({ kind: 'idle', text: '' });
  }

  function startEdit(product) {
    setForm(formFromProduct(product));
    setEditingId(productId(product));
    setImages(product.images || []);
    setRemovals([]);
    setFiles([]);
    setStatus({ kind: 'idle', text: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toggleRemoval(url) {
    setRemovals((current) => (current.includes(url) ? current.filter((item) => item !== url) : [...current, url]));
  }

  function addFiles(event) {
    const picked = Array.from(event.target.files || []);
    event.target.value = '';
    if (!picked.length) return;
    setFiles((current) => [...current, ...picked]);
  }

  function problemWithForm() {
    if (!form.name.trim()) return 'The product needs a name.';
    if (!form.reference.trim()) return 'The product needs a reference. The images are stored in a folder named after it.';
    if (!form.manufacturer.trim()) return 'The product needs a manufacturer.';
    if (!form.category) return 'Choose a category. A product cannot be saved without one.';
    if (form.amount.trim() !== '' && !Number.isFinite(Number(form.amount))) {
      return 'The price has to be a number, or empty when the price is on request.';
    }
    if (files.length > MAX_FILES) return `Add at most ${MAX_FILES} images in one save.`;
    const tooBig = files.find((file) => file.size > MAX_FILE_BYTES);
    if (tooBig) return `${tooBig.name} is larger than 5 MB.`;
    const wrongType = files.find((file) => !ALLOWED_TYPES.includes(file.type));
    if (wrongType) return `${wrongType.name} is not a JPEG, PNG or WebP image.`;
    return '';
  }

  function buildBody() {
    const body = new FormData();

    body.append('name', form.name.trim());
    body.append('reference', form.reference.trim());
    body.append('manufacturer', form.manufacturer.trim());
    body.append('manufacturerRef', form.manufacturerRef.trim());
    body.append('family', form.family.trim());
    body.append('category', form.category);
    body.append('price.amount', form.amount.trim() === '' ? '' : String(Number(form.amount)));
    body.append('price.currency', form.currency.trim() || 'USD');
    body.append('price.isOnRequest', form.isOnRequest ? 'true' : 'false');
    body.append('availability', form.availability.trim());
    body.append('shortDescription', form.shortDescription.trim());
    lines(form.features).forEach((line) => body.append('features', line));
    lines(form.clinicalUses).forEach((line) => body.append('clinicalUses', line));
    body.append('cleaningInstructions', form.cleaningInstructions.trim());

    specFields.forEach(([name]) => {
      if (name === 'barcode') return;
      body.append(`specifications.${name}`, form[name].trim());
    });
    if (form.barcode.trim()) body.append('specifications.barcode', form.barcode.trim());

    removals.forEach((url) => body.append('imagesToDelete', url));
    if (removals.length === 1) body.append('imagesToDelete', removals[0]);
    files.forEach((file) => body.append('images', file));

    return body;
  }

  async function refresh() {
    const fresh = await getProducts();
    setItems(fresh);
    return fresh;
  }

  async function save(event) {
    event.preventDefault();
    const problem = problemWithForm();
    if (problem) {
      setStatus({ kind: 'error', text: problem });
      return;
    }

    const editing = Boolean(editingId);
    setBusy(true);
    setStatus({ kind: 'saving', text: editing ? 'Saving…' : 'Adding…' });

    try {
      const saved = editing ? await updateProduct(editingId, buildBody()) : await createProduct(buildBody());
      const fresh = await refresh();
      const match = saved ? fresh.find((product) => productId(product) === productId(saved)) : null;

      if (match) startEdit(match);
      else startNew();

      setStatus({ kind: 'saved', text: editing ? 'Changes saved' : 'Product added' });
    } catch (error) {
      setStatus({ kind: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  async function remove(product) {
    if (!window.confirm(`Delete “${product.name}”? Its images are deleted from the server too.`)) return;
    setBusy(true);
    try {
      await deleteProduct(productId(product));
      await refresh();
      if (editingId === productId(product)) startNew();
      setStatus({ kind: 'saved', text: 'Product deleted' });
    } catch (error) {
      setStatus({ kind: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  const keptImages = images.filter((image) => !removals.includes(image.url));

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

      {categoriesFailed && (
        <p className="mt-4 rounded-sm border border-sand/40 bg-sand/10 px-3 py-2 text-[12.5px] text-sand">
          The category list did not load, so a product cannot be saved until it does. Reload the page to try again.
        </p>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_440px]">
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
                <div key={productId(product)} className="flex items-center gap-3 py-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-line bg-white">
                    <SafeImage
                      src={image && image.url}
                      alt={image && image.alt ? image.alt : product.name}
                      className="h-full w-full object-contain p-1"
                      fallback={<Scalpel className="h-4 w-4 text-teal/40" />}
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] text-ink">{product.name}</p>
                    <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                      {product.reference} · {product.manufacturer} ·{' '}
                      {product.price && product.price.amount > 0 ? formatPrice(product.price.amount) : 'on request'}
                      {categoryName(product) ? ` · ${categoryName(product)}` : ''}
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
              <Field label="Reference" hint="Also the image folder name">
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

            <Field
              label="Category"
              hint={categories.length === 0 ? 'No categories yet. A product needs one.' : undefined}
            >
              <select name="category" value={form.category} onChange={setField} className={inputClass} required>
                <option value="">Choose a category</option>
                {categoryOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </Field>

            <div className="grid grid-cols-3 gap-3">
              <Field label="Price">
                <input name="amount" value={form.amount} onChange={setField} placeholder="0" inputMode="decimal" className={inputClass} />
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
                {specFields.map(([name, label]) => (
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

            <div>
              <p className="label">Images</p>

              {images.length > 0 && (
                <ul className="mt-2 grid grid-cols-4 gap-2">
                  {images.map((image) => {
                    const removed = removals.includes(image.url);
                    return (
                      <li key={image.url} className="relative">
                        <span
                          className={`flex aspect-square items-center justify-center overflow-hidden rounded-sm border bg-white ${
                            removed ? 'border-sand/50 opacity-40' : 'border-line'
                          }`}
                        >
                          <SafeImage
                            src={image.url}
                            alt={image.alt || form.name}
                            className="h-full w-full object-contain p-1"
                            fallback={<Scalpel className="h-4 w-4 text-teal/40" />}
                          />
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleRemoval(image.url)}
                          className="absolute right-1 top-1 rounded-sm bg-paper/90 p-1 text-muted shadow-sm transition-colors hover:text-sand"
                          aria-label={removed ? 'Keep this image' : 'Delete this image on save'}
                        >
                          {removed ? <Check className="h-3 w-3" /> : <Close className="h-3 w-3" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              {previews.length > 0 && (
                <ul className="mt-2 grid grid-cols-4 gap-2">
                  {previews.map((preview) => (
                    <li key={preview.url} className="relative">
                      <span className="flex aspect-square items-center justify-center overflow-hidden rounded-sm border border-teal/40 bg-white">
                        <img src={preview.url} alt="" className="h-full w-full object-contain p-1" />
                      </span>
                      <button
                        type="button"
                        onClick={() => setFiles((current) => current.filter((file) => file !== preview.file))}
                        className="absolute right-1 top-1 rounded-sm bg-paper/90 p-1 text-muted shadow-sm transition-colors hover:text-sand"
                        aria-label="Remove this image before saving"
                      >
                        <Close className="h-3 w-3" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <label htmlFor="image-upload" className="btn-ghost mt-2 inline-flex cursor-pointer text-[12.5px]">
                <Plus className="h-3.5 w-3.5" />
                Add images
              </label>
              <input
                id="image-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={addFiles}
                className="sr-only"
              />
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted/80">
                JPEG, PNG or WebP, up to {MAX_FILES} files of 5 MB each. New images upload when you save, and
                deletions are applied on save too.
              </p>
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
