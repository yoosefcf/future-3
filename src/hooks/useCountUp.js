import { useEffect, useRef, useState } from 'react';

export function useCountUp(target, { duration = 1400, start = 0 } = {}) {
  const raw = String(target).trim();
  const numeric = Number(raw.replace(/,/g, ''));

  const isNumber = /^\d+(\.\d+)?$/.test(raw) && Number.isFinite(numeric);
  const [value, setValue] = useState(isNumber ? start : target);
  const ref = useRef(null);
  const done = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !isNumber || done.current) return;

    const run = () => {
      if (done.current) return;
      done.current = true;
      const startedAt = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - startedAt) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.round(start + (numeric - start) * eased));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    if (typeof IntersectionObserver === 'undefined') {
      run();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && run()),
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [numeric, isNumber, duration, start, target]);

  return { ref, value };
}
