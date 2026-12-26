import { cn } from '../lib/cn';

export default function Logo({ tone = 'dark', compact = false, className }) {
  const onDark = tone === 'dark';

  return (
    <span className={cn('flex items-center gap-2.5 sm:gap-3', className)}>
      <img
        src="/logo-mark.png"
        alt=""
        aria-hidden="true"
        className={cn(
          'w-auto shrink-0 transition-all duration-500 ease-soft',
          compact ? 'h-8 sm:h-9' : 'h-9 sm:h-11',
        )}
      />

      <span className="leading-none">
        <span
          className={cn(
            'block font-medium uppercase tracking-[0.14em] transition-all duration-500 ease-soft sm:tracking-[0.15em]',
            compact ? 'text-[11px] sm:text-[12px]' : 'text-[12px] sm:text-[13.5px]',
            onDark ? 'text-white' : 'text-ink',
          )}
        >
          Future Medical
        </span>
        <span
          className={cn(
            'mt-1.5 hidden text-[8.5px] uppercase tracking-[0.2em] sm:block',
            onDark ? 'text-white/45' : 'text-muted',
          )}
        >
          Authorized distributor · Egypt
        </span>
      </span>
    </span>
  );
}
