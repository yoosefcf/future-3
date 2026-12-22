import Counter from './Counter';
import Reveal from './Reveal';

export default function StatBlock({ value, suffix, label, delay = 0 }) {
  return (
    <Reveal delay={delay} className="group border-t border-line pt-5 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
      <p className="font-display text-3xl leading-none tracking-[-0.03em] text-ink sm:text-[2.4rem]">
        <Counter value={value} suffix={suffix} />
      </p>
      <p className="mt-2.5 font-mono text-[10px] uppercase leading-relaxed tracking-[0.18em] text-muted">
        {label}
      </p>
      <span className="mt-4 block h-px w-8 bg-teal/40 transition-all duration-500 group-hover:w-16 group-hover:bg-teal" />
    </Reveal>
  );
}
