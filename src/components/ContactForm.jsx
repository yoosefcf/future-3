import { useState } from 'react';
import { sendContactMessage } from '../lib/api';
import { site, whatsappLink } from '../data/site';
import { Check, WhatsApp } from './Icons';
import { categories } from '../data/categories';

const empty = {
  name: '',
  phone: '',
  email: '',
  organization: '',
  interest: '',
  message: '',
};

export default function ContactForm() {
  const [values, setValues] = useState(empty);
  const [state, setState] = useState('idle');

  function setField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    setState('sending');
    try {
      await sendContactMessage(values);
      setState('sent');
      setValues(empty);
    } catch {
      setState('error');
    }
  }

  if (state === 'sent') {
    return (
      <div className="rounded border border-teal/30 bg-teal-soft/50 p-7 text-center">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-sm bg-teal text-white">
          <Check className="h-5 w-5" />
        </span>
        <h3 className="mt-4 font-display text-xl text-ink">Message sent</h3>
        <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
          Thank you — our team replies within one working day. For anything urgent, WhatsApp is faster.
        </p>
        <a
          href={whatsappLink()}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary mt-5"
        >
          <WhatsApp className="h-4 w-4" />
          WhatsApp {site.whatsapp.display}
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Name *</span>
          <input
            required
            name="name"
            value={values.name}
            onChange={setField}
            placeholder="Dr. Sara Hassan"
            className="mt-1.5 w-full rounded-sm border border-line bg-porcelain px-3 py-2.5 text-[13.5px] text-ink placeholder:text-muted/50 focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal/25"
          />
        </label>

        <label className="block">
          <span className="label">Phone / WhatsApp *</span>
          <input
            required
            name="phone"
            value={values.phone}
            onChange={setField}
            placeholder="01X XXX XXXX"
            inputMode="tel"
            className="mt-1.5 w-full rounded-sm border border-line bg-porcelain px-3 py-2.5 text-[13.5px] text-ink placeholder:text-muted/50 focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal/25"
          />
        </label>

        <label className="block">
          <span className="label">Email</span>
          <input
            type="email"
            name="email"
            value={values.email}
            onChange={setField}
            placeholder="you@hospital.com"
            className="mt-1.5 w-full rounded-sm border border-line bg-porcelain px-3 py-2.5 text-[13.5px] text-ink placeholder:text-muted/50 focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal/25"
          />
        </label>

        <label className="block">
          <span className="label">Hospital / clinic</span>
          <input
            name="organization"
            value={values.organization}
            onChange={setField}
            placeholder="Organization name"
            className="mt-1.5 w-full rounded-sm border border-line bg-porcelain px-3 py-2.5 text-[13.5px] text-ink placeholder:text-muted/50 focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal/25"
          />
        </label>
      </div>

      <label className="block">
        <span className="label">Segment</span>
        <select
          name="interest"
          value={values.interest}
          onChange={setField}
          className="mt-1.5 w-full rounded-sm border border-line bg-porcelain px-3 py-2.5 text-[13.5px] text-ink focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal/25"
        >
          <option value="">Not sure yet</option>
          {categories.map((category) => (
            <option key={category.id} value={category.title}>
              {category.title}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="label">What do you need? *</span>
        <textarea
          required
          name="message"
          value={values.message}
          onChange={setField}
          rows={5}
          placeholder="Product names, quantities, or the procedure you are equipping for."
          className="mt-1.5 w-full resize-none rounded-sm border border-line bg-porcelain px-3 py-2.5 text-[13.5px] leading-relaxed text-ink placeholder:text-muted/50 focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal/25"
        />
      </label>

      {state === 'error' && (
        <p className="rounded-sm border border-sand/40 bg-sand/10 px-3 py-2.5 text-[12.5px] leading-relaxed text-ink">
          The message could not be sent right now. Please WhatsApp us on {site.whatsapp.display} or email{' '}
          {site.email} — we will pick it up straight away.
        </p>
      )}

      <button type="submit" disabled={state === 'sending'} className="btn-primary w-full py-3.5 disabled:opacity-60">
        {state === 'sending' ? 'Sending…' : 'Send message'}
      </button>

      <p className="text-center font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted">
        We reply within one working day
      </p>
    </form>
  );
}
