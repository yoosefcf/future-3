import { Close } from '../Icons';

export default function ActiveFilters({ chips, onRemove, onClear }) {
  if (!chips.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={`${chip.type}-${chip.value}`}
          type="button"
          onClick={() => onRemove(chip)}
          className="group inline-flex items-center gap-2 rounded-sm border border-teal/25 bg-teal-soft/70 py-1.5 pl-3 pr-2 text-[12px] text-teal-deep transition-all duration-300 hover:border-teal hover:bg-teal hover:text-white"
        >
          <span className="max-w-[190px] truncate">{chip.label}</span>
          <Close className="h-3 w-3 opacity-60 transition-opacity group-hover:opacity-100" />
        </button>
      ))}

      <button
        type="button"
        onClick={onClear}
        className="ml-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
      >
        Clear
      </button>
    </div>
  );
}
