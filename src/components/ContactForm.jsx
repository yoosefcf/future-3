import { useState } from 'react';
import { site, whatsappLink } from '../data/site';
import { Mail, WhatsApp } from './Icons';
import { categories } from '../data/categories';

const empty = {
  name: '',
  phone: '',
  email: '',
  organization: '',
  interest: '',
  message: '',
};

const fieldClass =
  'mt-1.5 w-full rounded-sm border border-line bg-porcelain px-3 py-2.5 text-[13.5px] text-ink placeholder:text-muted/50 focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal/25';

function draftLink(values) {
  const subject = values.organization.trim()
    ? `Website enquiry — ${values.organization.trim()}`
    : 'Website enquiry';
  const lines = [`Name: ${values.name.trim()}`, `Phone / WhatsApp: ${values.phone.trim()}`];
  if (values.email.trim()) lines.push(`Email: ${values.email.trim()}`);
  if (values.organization.trim()) lines.push(`Hospital / clinic: ${values.organization.trim()}`);
  if (values.interest) lines.push(`Segment: ${values.interest}`);
  lines.push('', values.message.trim());
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
}

export default function ContactForm() {
  const [values, setValues] = useState(empty);
  const [state, setState] = useState('idle');

  function setField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function onSubmit(event) {
    event.preventDefault();
    const link = draftLink(values);
    window.location.href = link;
    setState('draft');
  }

  function startOver() {
    setValues(empty);
    setState('idle');
  }

  if (state === 'draft') {
    return (
      <div className="rounded border border-teal/30 bg-teal-soft/50 p-7 text-center">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-sm bg-teal text-white">
          <Mail className="h-5 w-5" />
        </span>
        <h3 className="mt-4 font-display text-xl text-ink">Your message is in a draft</h3>
        <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
          We opened your mail app with these details already written. Press send there and it reaches the team. If
          nothing opened, write to {site.email} or send the same message on WhatsApp.
        </p>
        <div className="mt-5 flex flex-col gap-2">
          <a href={draftLink(values)} className="btn-ghost w-full">
            <Mail className="h-4 w-4" />
            Open the draft again
          </a>
          <a
            href={whatsappLink(`Hello Future Medical, ${values.name.trim()} here. ${values.message.trim()}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary w-full"
          >
            <WhatsApp className="h-4 w-4" />
            WhatsApp {site.whatsapp.display}
          </a>
          <button type="button" onClick={startOver} className="mt-1 text-[12.5px] text-muted hover:text-teal">
            Write another message
          </button>
        </div>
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
            className={fieldClass}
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
            className={fieldClass}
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
            className={fieldClass}
          />
        </label>

        <label className="block">
          <span className="label">Hospital / clinic</span>
          <input
            name="organization"
            value={values.organization}
            onChange={setField}
            placeholder="Organization name"
            className={fieldClass}
          />
        </label>
      </div>

      <label className="block">
        <span className="label">Segment</span>
        <select name="interest" value={values.interest} onChange={setField} className={fieldClass}>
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
          className={`${fieldClass} resize-none leading-relaxed`}
        />
      </label>

      <button type="submit" className="btn-primary w-full py-3.5">
        Write the email
      </button>

      <p className="text-center font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted">
        Opens in your mail app — we reply within one working day
      </p>
    </form>
  );
}
