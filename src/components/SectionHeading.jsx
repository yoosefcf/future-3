import Reveal from './Reveal';
import SplitWords from './SplitWords';
import { cn } from '../lib/cn';

export default function SectionHeading({ index, eyebrow, title, lede, action, align = 'start', className }) {
  return (
    <div
      className={cn(
        'flex flex-col gap-6 md:flex-row md:items-end md:justify-between',
        align === 'center' && 'md:flex-col md:items-center md:text-center',
        className,
      )}
    >
      <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
        <Reveal as="p" className="label mb-4">
          {eyebrow}
        </Reveal>

        <SplitWords as="h2" text={title} className="display-lg text-ink" />

        {lede && (
          <Reveal as="p" delay={140} className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
            {lede}
          </Reveal>
        )}
      </div>

      {action && (
        <Reveal delay={200} className="shrink-0">
          {action}
        </Reveal>
      )}
    </div>
  );
}
