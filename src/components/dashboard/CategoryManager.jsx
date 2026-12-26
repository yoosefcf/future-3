import { useRef, useState } from 'react';
import { createCategory, deleteCategory, updateCategory } from '../../lib/api';
import { useSession } from '../../lib/session';
import { Check, Close, Plus } from '../Icons';
import { cn } from '../../lib/cn';

const inputClass =
  'mt-1.5 w-full rounded-sm border border-line bg-porcelain px-3 py-2 text-[13.5px] text-ink placeholder:text-muted/50 focus:border-teal focus:outline-none';

const emptyForm = { name: '', description: '', parent: '', isActive: true };

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-muted/80">{hint}</span>}
    </label>
  );
}

export default function CategoryManager({ categories, loading, error, onChanged }) {
  const { write } = useSession();
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState('');
  const [status, setStatus] = useState({ kind: 'idle', text: '' });
  const [busy, setBusy] = useState(false);
  const formRef = useRef(null);

  const parentOptions = categories.filter((category) => category._id !== editingId);
  const parentName = (category) => {
    if (!category.parent) return '';
    const match = categories.find((item) => item._id === category.parent);
    return match ? match.name : '';
  };

  function setField(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  }

  function revealForm() {
    if (typeof window === 'undefined' || window.matchMedia('(min-width: 1024px)').matches) return;
    requestAnimationFrame(() => {
      const node = formRef.current;
      if (!node) return;
      const header = document.querySelector('header');
      const offset = (header ? header.getBoundingClientRect().height : 0) + 12;
      const top = node.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
    });
  }

  function startNew() {
    setForm(emptyForm);
    setEditingId('');
    setStatus({ kind: 'idle', text: '' });
    revealForm();
  }

  function startEdit(category) {
    setForm({
      name: category.name || '',
      description: category.description || '',
      parent: category.parent || '',
      isActive: category.isActive !== false,
    });
    setEditingId(category._id);
    setStatus({ kind: 'idle', text: '' });
    revealForm();
  }

  async function save(event) {
    event.preventDefault();
    if (busy) return;
    const name = form.name.trim();
    if (!name) {
      setStatus({ kind: 'error', text: 'The category needs a name.' });
      return;
    }

    const payload = {
      name,
      description: form.description.trim(),
      parent: form.parent || null,
      isActive: form.isActive,
    };

    const editing = Boolean(editingId);
    setBusy(true);
    setStatus({ kind: 'saving', text: editing ? 'Saving…' : 'Creating…' });
    try {
      if (editing) await write(updateCategory, editingId, payload);
      else await write(createCategory, payload);
      await onChanged();
      setForm(emptyForm);
      setEditingId('');
      setStatus({ kind: 'saved', text: editing ? 'Category updated.' : 'Category created.' });
    } catch (problem) {
      setStatus({ kind: 'error', text: problem.message });
    } finally {
      setBusy(false);
    }
  }

  async function remove(category) {
    if (busy) return;
    const question = `Delete “${category.name}”? It is hidden from the catalog and from this list. Products keep it until you change them.`;
    if (!window.confirm(question)) return;

    setBusy(true);
    setStatus({ kind: 'saving', text: 'Deleting…' });
    try {
      await write(deleteCategory, category._id);
      await onChanged();
      if (editingId === category._id) {
        setForm(emptyForm);
        setEditingId('');
      }
      setStatus({ kind: 'saved', text: 'Category deleted. It is hidden from the catalog and from this list.' });
    } catch (problem) {
      setStatus({ kind: 'error', text: problem.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_440px]">
      <div>
        <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
          <p className="label text-ink">{categories.length} active categories</p>
          <button type="button" onClick={startNew} disabled={busy} className="btn-ghost px-3 py-1.5 text-[12px]">
            <Plus className="h-3.5 w-3.5" />
            New category
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-3 rounded-sm border border-rose-200 bg-rose-50 px-3 py-2 text-[12.5px] text-rose-800">
            Could not load categories: {error} Reload the page to try again.
          </p>
        )}

        <div className="divide-y divide-line border-b border-line">
          {categories.map((category) => (
            <div key={category._id} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] text-ink">{category.name}</p>
                <p className="mt-0.5 truncate font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  {parentName(category) ? `Under ${parentName(category)}` : 'Top level'}
                  {category.description ? ` · ${category.description}` : ''}
                </p>
              </div>
              <span
                className={cn(
                  'shrink-0 rounded-full border px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em]',
                  category.isActive === false ? 'border-line text-muted' : 'border-teal/40 text-teal',
                )}
              >
                {category.isActive === false ? 'Hidden' : 'Active'}
              </span>
              <button
                type="button"
                onClick={() => startEdit(category)}
                disabled={busy}
                className="btn-ghost px-3 py-1.5 text-[12px]"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => remove(category)}
                disabled={busy}
                className="rounded-sm border border-line p-1.5 text-muted transition-colors hover:border-sand hover:text-sand"
                aria-label={`Delete ${category.name}`}
              >
                <Close className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}

          {categories.length === 0 && (
            <p className="py-8 text-center text-[13px] text-muted">
              {loading ? 'Loading categories…' : 'No active categories yet. Add the first one on the right.'}
            </p>
          )}
        </div>
      </div>

      <form ref={formRef} onSubmit={save} aria-busy={busy} className="rounded border border-line bg-paper p-5">
        <div className="flex items-center justify-between">
          <p className="label text-ink">{editingId ? 'Edit category' : 'New category'}</p>
          {editingId && (
            <button
              type="button"
              onClick={startNew}
              disabled={busy}
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-teal"
            >
              Cancel
            </button>
          )}
        </div>

        {status.kind !== 'idle' && (
          <p
            role={status.kind === 'error' ? 'alert' : 'status'}
            className={cn(
              'mt-3 rounded-sm border px-3 py-2 text-[12.5px]',
              status.kind === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-800'
                : 'border-teal/30 bg-teal/10 text-teal',
            )}
          >
            {status.text}
          </p>
        )}

        <fieldset disabled={busy} className="mt-4 min-w-0 space-y-4">
          <Field label="Name" hint="The slug is generated from the name on the server.">
            <input name="name" value={form.name} onChange={setField} className={inputClass} required />
          </Field>

          <Field label="Description">
            <textarea
              name="description"
              value={form.description}
              onChange={setField}
              rows={3}
              className={inputClass}
            />
          </Field>

          <Field label="Parent category" hint="Optional. Use it to place this category under another one.">
            <select name="parent" value={form.parent} onChange={setField} className={inputClass}>
              <option value="">No parent (top level)</option>
              {parentOptions.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>

          <label className="flex items-start gap-2 text-[12.5px] text-muted">
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={setField}
              className="mt-0.5 h-4 w-4 accent-[#00b4cc]"
            />
            <span>
              Active
              <span className="mt-0.5 block text-[11px] text-muted/80">
                Only active categories appear in the catalog and in this list.
              </span>
            </span>
          </label>

          <button type="submit" className="btn-primary w-full py-3 disabled:opacity-60">
            <Check className="h-4 w-4" />
            <span>{busy ? 'Working…' : editingId ? 'Save category' : 'Add category'}</span>
          </button>
        </fieldset>
      </form>
    </div>
  );
}
