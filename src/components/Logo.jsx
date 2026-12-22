import { cn } from '../lib/cn';

export default function Logo({ tone = 'dark', compact = false, className }) {
  const onDark = tone === 'dark';

  return (
    <span className={cn('flex items-center gap-3', className)}>
      <img
        src="/logo-mark.png"
        alt=""
        aria-hidden="true"
        className={cn('w-auto shrink-0 transition-all duration-500 ease-soft', compact ? 'h-9' : 'h-11')}
      />

      <span className="leading-none">
        <span
          className={cn(
            'block font-medium uppercase tracking-[0.15em] transition-all duration-500 ease-soft',
            compact ? 'text-[12px]' : 'text-[13.5px]',
            onDark ? 'text-white' : 'text-ink',
          )}
        >
          Future Medical
        </span>
        <span
          className={cn(
            'mt-1.5 block text-[8.5px] uppercase tracking-[0.2em]',
            onDark ? 'text-white/45' : 'text-muted',
          )}
        >
          Authorized distributor · Egypt
        </span>
      </span>
    </span>
  );
}
