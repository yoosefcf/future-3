import { useEffect, useMemo, useState } from 'react';
import { createProduct, deleteProduct, getCategories, getProducts, updateProduct } from '../lib/api';
import { categoryId, categoryName, productId } from '../lib/products';
import Seo from '../components/Seo';
import Modal from '../components/Modal';
import CategoryManager from '../components/dashboard/CategoryManager';
import { useSession } from '../lib/session';
import { SignOutButton } from './DashboardAccess';
import SafeImage from '../components/SafeImage';
import { pageSeo } from '../data/seo';
import { cn } from '../lib/cn';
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
  'mt-1.5 w-full rounded-sm border border-line bg-porcelain px-3 py-2 text-[13.5px] text-ink focus:border-teal focus:outline-none';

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
  const specs = product.specifications || {};

  return {
    name: product.name || '',
    reference: product.reference || '',
    manufacturer: product.manufacturer || '',
    manufacturerRef: product.manufacturerRef || '',
    family: product.family || '',
    category: categoryId(product),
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
  const { user, write } = useSession();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoriesError, setCategoriesError] = useState('');
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [imageError, setImageError] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState('');
  const [images, setImages] = useState([]);
  const [removals, setRemovals] = useState([]);
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState({ kind: 'idle', text: '' });
  const [dialogError, setDialogError] = useState('');
  const [dialog, setDialog] = useState(null);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('products');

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
      .catch((error) => {
        if (alive) setCategoriesError(error.message);
      })
      .finally(() => {
        if (alive) setCategoriesLoading(false);
      });

    return () => {
      alive = false;
    };
  }, []);

  const [previews, setPreviews] = useState([]);

  useEffect(() => {
    const next = files.map((file) => ({ file, url: URL.createObjectURL(file) }));
    setPreviews(next);
    return () => next.forEach((preview) => URL.revokeObjectURL(preview.url));
  }, [files]);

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

  const dialogOpen = Boolean(dialog);
  const closeDialog = () => {
    if (busy) return;
    setDialog(null);
    setDialogError('');
  };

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
    setImageError('');
    setDialogError('');
    setDialog({ mode: 'new' });
  }

  function startEdit(product) {
    setForm(formFromProduct(product));
    setEditingId(productId(product));
    setImages(product.images || []);
    setRemovals([]);
    setFiles([]);
    setImageError('');
    setDialogError('');
    setDialog({ mode: 'edit', product });
  }

  function askDelete(product) {
    setDialogError('');
    setDialog({ mode: 'delete', product });
  }

  function toggleRemoval(url) {
    setRemovals((current) => (current.includes(url) ? current.filter((item) => item !== url) : [...current, url]));
  }

  function addFiles(event) {
    const picked = Array.from(event.target.files || []);
    event.target.value = '';
    if (!picked.length) return;
    const next = [...files, ...picked];
    const problem = problemWithFiles(next);
    setImageError(problem);
    if (!problem) setFiles(next);
  }

  function problemWithForm() {
    if (!form.name.trim()) return 'The product needs a name.';
    if (!form.reference.trim()) return 'The product needs a reference. The images are stored in a folder named after it.';
    if (!form.manufacturer.trim()) return 'The product needs a manufacturer.';
    if (!form.category) return 'Choose a category. A product cannot be saved without one.';
    return imageError || problemWithFiles(files);
  }

  function problemWithFiles(files) {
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
    body.append('availability', form.availability.trim());
    body.append('shortDescription', form.shortDescription.trim());
    lines(form.features).forEach((line) => body.append('features[]', line));
    lines(form.clinicalUses).forEach((line) => body.append('clinicalUses[]', line));
    body.append('cleaningInstructions', form.cleaningInstructions.trim());

    specFields.forEach(([name]) => {
      if (name === 'barcode') return;
      const key = name === 'specRef' ? 'ref' : name;
      body.append(`specifications[${key}]`, form[name].trim());
    });
    if (form.barcode.trim()) body.append('specifications[barcode]', form.barcode.trim());

    removals.forEach((url) => body.append('imagesToDelete[]', url));
    files.forEach((file) => body.append('images', file));

    return body;
  }

  async function refresh() {
    const fresh = await getProducts();
    setItems(fresh);
    return fresh;
  }

  async function refreshCategories() {
    const fresh = await getCategories();
    setCategories(fresh);
    setCategoriesError('');
    return fresh;
  }

  async function save(event) {
    event.preventDefault();
    if (busy) return;
    const problem = problemWithForm();
    if (problem) {
      setDialogError(problem);
      return;
    }

    const editing = Boolean(editingId);
    setBusy(true);
    setDialogError('');

    try {
      const saved = editing
        ? await write(updateProduct, editingId, buildBody())
        : await write(createProduct, buildBody());
      const notice = editing ? 'Changes saved.' : 'Product added.';
      setDialog(null);
      if (!editing) setQuery('');
      setStatus({ kind: 'saved', text: notice });
      try {
        await refresh();
      } catch (error) {
        const savedId = productId(saved);
        if (savedId) {
          setItems((current) => editing
            ? current.map((item) => productId(item) === savedId ? saved : item)
            : [saved, ...current.filter((item) => productId(item) !== savedId)]);
        }
        setStatus({ kind: 'warning', text: `${notice} The list could not refresh: ${error.message}` });
      }
    } catch (error) {
      setDialogError(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    const product = dialog && dialog.product;
    if (!product || busy) return;
    const id = productId(product);
    setBusy(true);
    setDialogError('');

    try {
      await write(deleteProduct, id);
      setDialog(null);
      if (editingId === id) setEditingId('');
      setItems((current) => current.filter((item) => productId(item) !== id));
      setStatus({ kind: 'saved', text: 'Product deleted.' });
      try {
        await refresh();
      } catch (error) {
        setStatus({ kind: 'warning', text: `Product deleted. The list could not refresh: ${error.message}` });
      }
    } catch (error) {
      setDialogError(error.message);
    } finally {
      setBusy(false);
    }
  }

  const deleting = dialog && dialog.mode === 'delete' ? dialog.product : null;
  const editing = dialog && dialog.mode === 'edit';

  return (
    <section className="page-x py-10 lg:py-14">
      <Seo
        title={pageSeo.dashboard.title}
        description={pageSeo.dashboard.description}
        path={pageSeo.dashboard.path}
        noindex
      />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-teal">Dashboard</p>
          <h1 className="mt-2 font-display text-3xl tracking-[-0.03em] text-ink">
            {tab === 'products' ? 'Products' : 'Categories'}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="mr-2">
            <p className="text-sm font-medium text-ink">{user.name}</p>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {tab === 'products' ? `${items.length} in the database` : `${categories.length} active`}
            </p>
          </div>
          <SignOutButton disabled={busy} />
          {tab === 'products' && (
            <button type="button" onClick={startNew} disabled={busy} className="btn-primary px-4 py-2.5 text-[13px]">
              <Plus className="h-4 w-4" />
              <span>New product</span>
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-center gap-1 border-b border-line">
        {[
          ['products', 'Products'],
          ['categories', 'Categories'],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            aria-current={tab === key ? 'page' : undefined}
            className={cn(
              '-mb-px border-b-2 px-4 py-2.5 text-[13px] transition-colors',
              tab === key ? 'border-teal text-teal' : 'border-transparent text-muted hover:text-ink',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {status.kind !== 'idle' && (
        <p
          role={status.kind === 'error' ? 'alert' : 'status'}
          className={`mt-4 rounded-sm border px-3 py-2 text-[12.5px] ${
            ['error', 'warning'].includes(status.kind) ? 'border-rose-200 bg-rose-50 text-rose-800' : 'border-teal/30 bg-teal/10 text-teal'
          }`}
        >
          {status.text}
        </p>
      )}

      {tab === 'products' && categoriesError && (
        <p role="alert" className="mt-4 rounded-sm border border-rose-200 bg-rose-50 px-3 py-2 text-[12.5px] text-rose-800">
          Could not load categories: {categoriesError} Reload the page to try again.
        </p>
      )}

      {tab === 'products' ? (
        <div className="mt-6">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search products"
              className="w-full rounded-sm border border-line bg-porcelain py-2.5 pl-9 pr-3 text-[13.5px] text-ink :text-muted/60 focus:border-teal focus:outline-none"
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
                      {product.reference} · {product.manufacturer}
                      {categoryName(product) ? ` · ${categoryName(product)}` : ''}
                    </p>
                  </div>
                  <button type="button" onClick={() => startEdit(product)} disabled={busy} className="btn-ghost px-3 py-1.5 text-[12px]">
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => askDelete(product)}
                    disabled={busy}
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
      ) : (
        <CategoryManager
          categories={categories}
          loading={categoriesLoading}
          error={categoriesError}
          onChanged={refreshCategories}
        />
      )}

      <Modal
        open={dialogOpen && (dialog.mode === 'new' || dialog.mode === 'edit')}
        title={editing ? 'Edit product' : 'New product'}
        description={editing ? 'Change what you need and save. Everything else stays as it is.' : 'Fill in the product, then save it to the catalog.'}
        onClose={closeDialog}
        footer={
          <div className="flex flex-wrap items-center justify-end gap-3">
            <button type="button" onClick={closeDialog} disabled={busy} className="btn-ghost px-4 py-2.5 text-[12.5px]">
              Cancel
            </button>
            <button
              type="submit"
              form="product-form"
              disabled={busy || Boolean(imageError) || categoriesLoading || (!form.category && !categories.length)}
              className="btn-primary px-5 py-2.5 text-[12.5px] disabled:opacity-60"
            >
              <Check className="h-4 w-4" />
              <span>{busy ? 'Working…' : editing ? 'Save changes' : 'Add product'}</span>
            </button>
          </div>
        }
      >
        <form id="product-form" onSubmit={save} aria-busy={busy} className="space-y-4">
          {dialogError && (
            <p role="alert" className="rounded-sm border border-rose-200 bg-rose-50 px-3 py-2 text-[12.5px] text-rose-800">
              {dialogError}
            </p>
          )}

          <fieldset disabled={busy} className="min-w-0 space-y-4">
            <Field label="Name">
              <input name="name" value={form.name} onChange={setField} className={inputClass} required data-autofocus />
            </Field>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Reference">
                <input name="reference" value={form.reference} onChange={setField} className={inputClass} required />
              </Field>
              <Field label="Manufacturer">
                <input name="manufacturer" value={form.manufacturer} onChange={setField} className={inputClass} required />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Manufacturer ref">
                <input name="manufacturerRef" value={form.manufacturerRef} onChange={setField} className={inputClass} />
              </Field>
              <Field label="Family">
                <input name="family" value={form.family} onChange={setField} className={inputClass} />
              </Field>
            </div>

            <Field
              label="Category"
              hint={categoriesLoading ? 'Loading categories…' : !categoriesError && categories.length === 0 ? 'No active categories yet. Add one on the Categories tab.' : undefined}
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
              <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {specFields.map(([name, label]) => (
                  <label key={name} className="block">
                    <span className="text-[11px] text-muted">{label}</span>
                    <input name={name} value={form[name]} onChange={setField} className={`${inputClass} mt-1`} />
                  </label>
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
                        onClick={() => {
                          setFiles((current) => current.filter((file) => file !== preview.file));
                          setImageError('');
                        }}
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
                deletions are applied on save too. Images are optional.
              </p>
              {imageError && (
                <div className="mt-2 rounded-sm border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                  <p role="alert">{imageError}</p>
                  <button type="button" onClick={() => setImageError('')} className="mt-1 underline">
                    Continue without those files
                  </button>
                </div>
              )}
            </div>
          </fieldset>
        </form>
      </Modal>

      <Modal
        open={dialogOpen && dialog.mode === 'delete'}
        title="Delete this product?"
        size="sm"
        onClose={closeDialog}
        footer={
          <div className="flex flex-wrap items-center justify-end gap-3">
            <button type="button" onClick={closeDialog} disabled={busy} className="btn-ghost px-4 py-2.5 text-[12.5px]">
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmDelete}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-sm bg-rose-700 px-5 py-2.5 text-[12.5px] text-white transition-colors hover:bg-rose-800 disabled:opacity-60"
            >
              <Close className="h-3.5 w-3.5" />
              {busy ? 'Deleting…' : 'Delete product'}
            </button>
          </div>
        }
      >
        {deleting && (
          <div className="space-y-3">
            <p className="text-[13.5px] leading-relaxed text-ink">
              You are about to delete <span className="font-medium">{deleting.name}</span>
              {deleting.reference ? ` (${deleting.reference})` : ''}.
            </p>
            <p className="text-[12.5px] leading-relaxed text-muted">
              Its images are deleted from the server too, and the product disappears from the catalog. This cannot be
              undone.
            </p>
            {dialogError && (
              <p role="alert" className="rounded-sm border border-rose-200 bg-rose-50 px-3 py-2 text-[12.5px] text-rose-800">
                {dialogError}
              </p>
            )}
          </div>
        )}
      </Modal>
    </section>
  );
}
