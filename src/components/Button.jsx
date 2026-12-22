import { Link } from 'react-router-dom';
import { ArrowRight } from './Icons';
import { cn } from '../lib/cn';

const variants = {
  primary: 'btn-primary',
  ghost: 'btn-ghost',
  dark: 'btn-dark',
  light: 'btn-light',
};

export default function Button({ to, href, variant = 'primary', arrow = false, className, children, ...rest }) {
  const classes = cn(variants[variant] || variants.primary, 'group', className);
  const content = (
    <>
      <span>{children}</span>
      {arrow && <ArrowRight className="h-4 w-4 group-hover:translate-x-1" />}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" className={classes} {...rest}>
      {content}
    </button>
  );
}
