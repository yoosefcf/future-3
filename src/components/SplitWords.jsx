import { useEffect, useRef } from 'react';
import { cn } from '../lib/cn';

export default function SplitWords({ text, as: Tag = 'span', className, step = 55, start = 0 }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const words = Array.from(el.querySelectorAll('.word'));

    if (typeof IntersectionObserver === 'undefined') {
      words.forEach((word) => word.classList.add('is-in'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          words.forEach((word) => word.classList.add('is-in'));
          observer.disconnect();
        });
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const words = String(text).split(' ');

  return (
    <Tag ref={ref} className={className}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <span className="word" style={{ '--d': `${start + index * step}ms` }}>
            {word}
          </span>
          {index < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </Tag>
  );
}
