import { useCountUp } from '../hooks/useCountUp';
import { cn } from '../lib/cn';

export default function Counter({ value, suffix = '', className }) {
  const { ref, value: current } = useCountUp(value);

  return (
    <span ref={ref} className={cn('tabular', className)}>
      {current}
      {suffix}
    </span>
  );
}
