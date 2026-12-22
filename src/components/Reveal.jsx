import { useReveal } from '../hooks/useReveal';
import { cn } from '../lib/cn';

const variants = {
  up: '',
  left: 'reveal-left',
  right: 'reveal-right',
  scale: 'reveal-scale',
  clip: 'reveal-clip',
  none: 'reveal-none',
};

export default function Reveal({
  as: Tag = 'div',
  variant = 'up',
  delay = 0,
  className,
  children,
  ...rest
}) {
  const ref = useReveal();
  const variantClass = variants[variant] ?? '';

  return (
    <Tag
      ref={ref}
      className={cn('reveal', variantClass, variant === 'none' && '!opacity-100 !translate-y-0', className)}
      style={{ '--reveal-delay': `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
