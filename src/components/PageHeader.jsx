import Reveal from './Reveal';
import SplitWords from './SplitWords';
import { cn } from '../lib/cn';

export default function PageHeader({ index, eyebrow, title, lede, children, className }) {
  return (
    <header className={cn('relative overflow-hidden border-b border-line bg-paper', className)}>
      <div className="pointer-events-none absolute inset-0 chart-grid opacity-60" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 -top-32 h-72 w-72 rounded-full bg-teal-soft blur-3xl" aria-hidden="true" />

      <div className="page-x relative py-14 sm:py-16 lg:py-20">
        <Reveal as="p" className="label mb-5">
          {eyebrow}
        </Reveal>

        <SplitWords
          as="h1"
          text={title}
          className="max-w-4xl font-display text-[2.2rem] leading-[1.02] tracking-[-0.03em] text-ink sm:text-5xl lg:text-[3.6rem]"
        />

        {lede && (
          <Reveal as="p" delay={180} className="mt-6 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-lg">
            {lede}
          </Reveal>
        )}

        {children && (
          <Reveal delay={240} className="mt-8">
            {children}
          </Reveal>
        )}
      </div>
    </header>
  );
}
