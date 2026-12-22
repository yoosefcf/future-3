import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Close } from '../Icons';
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll';
import FilterPanel from './FilterPanel';

export default function FilterSheet({ open, onClose, resultCount, ...panelProps }) {
  useLockBodyScroll(open);

  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
      <div className="absolute inset-0 bg-night/45 fade-in" onClick={onClose} />

      <div className="sheet-in absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col rounded-t-lg bg-paper shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <p className="label text-ink">Filters</p>
            <p className="mt-1 font-mono text-[10px] text-muted">{resultCount} results</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-sm border border-line text-ink"
            aria-label="Close filters"
          >
            <Close />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          <FilterPanel {...panelProps} resultCount={resultCount} />
        </div>

        <div className="border-t border-line bg-paper px-5 py-4">
          <button type="button" onClick={onClose} className="btn-primary w-full">
            Show {resultCount} {resultCount === 1 ? 'product' : 'products'}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
