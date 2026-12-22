import { useEffect, useState } from 'react';
import { cn } from '../lib/cn';

export default function SafeImage({ src, alt, className, fallback, ...rest }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return fallback || null;
  }

  return (
    <img
      src={src}
      alt={alt || ''}
      className={cn(className)}
      onError={() => setFailed(true)}
      {...rest}
    />
  );
}
