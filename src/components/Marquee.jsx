import { cn } from '../lib/cn';

export default function Marquee({ items, className, slow = false, reverse = false }) {
  const row = [...items, ...items];

  return (
    <div className={cn('marquee-wrap overflow-hidden', className)}>
      <div className={cn('marquee', slow && 'marquee-slow', reverse && 'marquee-reverse')}>
        {row.map((item, index) => (
          <span key={`${item}-${index}`} className="flex shrink-0 items-center">
            <span className="whitespace-nowrap">{item}</span>
            <span className="mx-5 inline-block h-1 w-1 shrink-0 rounded-full bg-current opacity-40" aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  );
}
