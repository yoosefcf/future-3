import { useRef } from 'react';
import { cn } from '../lib/cn';

export default function OtpInput({ value = '', onChange, length = 6, disabled = false }) {
  const boxes = useRef([]);
  const digits = value.split('');

  function focusBox(index) {
    const box = boxes.current[Math.max(0, Math.min(length - 1, index))];
    if (box) box.focus();
  }

  function write(next) {
    onChange(next.slice(0, length));
  }

  function handleChange(index, event) {
    const typed = event.target.value.replace(/\D/g, '');
    if (!typed) {
      const next = digits.slice();
      next[index] = '';
      write(next.join(''));
      return;
    }
    const next = digits.slice();
    typed.split('').forEach((char, offset) => {
      if (index + offset < length) next[index + offset] = char;
    });
    write(next.join('').replace(/\s/g, ''));
    focusBox(index + typed.length);
  }

  function handleKeyDown(index, event) {
    if (event.key === 'Backspace') {
      event.preventDefault();
      const next = digits.slice();
      if (next[index]) {
        next[index] = '';
        write(next.join(''));
        return;
      }
      if (index > 0) {
        next[index - 1] = '';
        write(next.join(''));
        focusBox(index - 1);
      }
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focusBox(index - 1);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      focusBox(index + 1);
    }
  }

  function handlePaste(index, event) {
    event.preventDefault();
    const pasted = (event.clipboardData.getData('text') || '').replace(/\D/g, '');
    if (!pasted) return;
    const next = digits.slice();
    pasted.split('').forEach((char, offset) => {
      if (index + offset < length) next[index + offset] = char;
    });
    write(next.join(''));
    focusBox(index + pasted.length);
  }

  return (
    <div className="mt-1.5 flex gap-2" role="group" aria-label="Verification code">
      {Array.from({ length }).map((_, index) => (
        <input
          key={index}
          ref={(node) => {
            boxes.current[index] = node;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          maxLength={length}
          value={digits[index] || ''}
          onChange={(event) => handleChange(index, event)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={(event) => handlePaste(index, event)}
          onFocus={(event) => event.target.select()}
          disabled={disabled}
          aria-label={`Digit ${index + 1}`}
          className={cn(
            'h-12 w-full min-w-0 rounded-sm border border-line bg-porcelain text-center font-mono text-lg text-ink outline-none transition-colors focus:border-teal disabled:opacity-60',
            digits[index] ? 'border-teal/40' : '',
          )}
        />
      ))}
    </div>
  );
}
