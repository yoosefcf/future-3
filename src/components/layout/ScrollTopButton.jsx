import { useEffect, useState } from 'react';
import { ArrowUp } from '../Icons';
import { cn } from '../../lib/cn';

export default function ScrollTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 500);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={cn(
        'fixed bottom-5 left-5 z-40 hidden sm:flex h-11 w-11 items-center justify-center rounded-sm border border-line bg-paper text-ink shadow-plate transition-all duration-300 ease-soft hover:border-teal hover:bg-teal hover:text-white',
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0',
      )}
      aria-label="Back to top"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
