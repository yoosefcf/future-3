import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Seo from '../components/Seo';
import Logo from '../components/Logo';
import Reveal from '../components/Reveal';
import SplitWords from '../components/SplitWords';
import Button from '../components/Button';
import { Check } from '../components/Icons';
import { cn } from '../lib/cn';
import { register, resendVerification } from '../lib/api';
import { useSession } from '../lib/session';

const inputClass =
  'mt-2 block w-full rounded-sm border border-line bg-porcelain px-3 py-2.5 text-sm text-ink placeholder:text-muted/50 outline-none transition-colors focus:border-teal disabled:opacity-60';

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

const emptyForm = { name: '', email: '', phone: '', password: '', confirm: '' };

const benefits = [
  ['Your details saved once', 'Name, phone and delivery addresses live on your profile instead of in a message thread.'],
  ['You keep control', 'Change your password or contact details yourself, whenever they change.'],
  ['The catalog stays open', 'Browsing products and catalogs never needs an account. The product dashboard stays admin only.'],
];

function problemWith(form) {
  const name = form.name.trim();
  const email = form.email.trim();
  const phone = form.phone.trim();
  if (name.length < 2) return 'Enter your full name, at least 2 characters.';
  if (name.length > 50) return 'Your name cannot be longer than 50 characters.';
  if (!email && !phone) return 'Add an email address or a phone number, so we can reach you.';
  if (email && !EMAIL_PATTERN.test(email)) return 'Enter a valid email address, for example name@hospital.com.';
  if (phone.length > 20) return 'The phone number cannot be longer than 20 characters.';
  if (phone && phone.replace(/[^0-9]/g, '').length < 8) return 'Enter a full phone number, including the country code.';
  if (form.password.length < 8) return 'Use at least 8 characters for your password.';
  if (form.password !== form.confirm) return 'The two passwords do not match.';
  return '';
}

export default function Register() {
  const { user } = useSession();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [sentTo, setSentTo] = useState('');
  const [resendStatus, setResendStatus] = useState({ kind: 'idle', text: '' });
  const [resending, setResending] = useState(false);

  if (user && !done) return <Navigate to="/account" replace />;

  function setField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const problem = problemWith(form);
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const email = form.email.trim();
      const phone = form.phone.trim();
      await register({
        name: form.name.trim(),
        password: form.password,
        ...(email ? { email } : {}),
        ...(phone ? { phone } : {}),
      });
      setSentTo(email);
      setDone(true);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    if (resending || !sentTo) return;
    setResending(true);
    setResendStatus({ kind: 'idle', text: '' });
    try {
      await resendVerification(sentTo);
      setResendStatus({ kind: 'sent', text: 'Sent again. Check your inbox in a minute.' });
    } catch (problem) {
      setResendStatus({ kind: 'error', text: problem.message });
    } finally {
      setResending(false);
    }
  }

  return (
    <section className="relative overflow-hidden bg-porcelain">
      <Seo
        title="Create an account | Future Medical"
        description="Create a Future Medical account to keep your contact and delivery details in one place."
        path="/register"
      />
      <div className="pointer-events-none absolute inset-0 chart-grid opacity-40" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-teal-soft blur-3xl" aria-hidden="true" />

      <div className="page-x relative grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_460px] lg:items-start lg:gap-16 lg:py-20">
        <div>
          <Reveal as="p" className="label-teal">Your account</Reveal>
          <SplitWords
            as="h1"
            text="Open your Future Medical account"
            className="mt-4 max-w-xl font-display text-[2.3rem] leading-[1.02] tracking-[-0.035em] text-ink sm:text-5xl lg:text-[3.4rem]"
          />
          <Reveal as="p" delay={140} className="mt-5 max-w-lg text-[15px] leading-relaxed text-muted sm:text-base">
            One account for the catalog, your contact details and the addresses you order to. It takes a minute and
            nothing is charged.
          </Reveal>

          <div className="mt-10 border-t border-line">
            {benefits.map(([title, text], index) => (
              <Reveal key={title} delay={index * 90} className="flex gap-4 border-b border-line py-5">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-teal/40 text-teal">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span>
                  <span className="block text-[14.5px] text-ink">{title}</span>
                  <span className="mt-1 block text-[13.5px] leading-relaxed text-muted">{text}</span>
                </span>
              </Reveal>
            ))}
          </div>

          <Reveal as="p" delay={120} className="mt-6 font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted/80">
            Need a quote instead? <Link to="/contact" className="text-teal underline-offset-4 hover:underline">Talk to sales</Link>
          </Reveal>
        </div>

        <Reveal delay={80} className="order-first rounded-lg border border-line bg-paper p-6 shadow-plate sm:p-8 lg:order-none">
          <Logo tone="light" compact className="border-b border-line pb-5" />

          {done ? (
            <div className="mt-6">
              <p className="label-teal">Account created</p>
              <h2 className="mt-2 font-display text-2xl tracking-[-0.03em] text-ink">Check your email</h2>
              {sentTo ? (
                <>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    We sent a verification link to <span className="text-ink">{sentTo}</span>. Open it to confirm your
                    address, then sign in with your password.
                  </p>
                  <p className="mt-3 rounded-sm border border-line bg-porcelain px-3 py-2 text-[13px] leading-relaxed text-muted">
                    The link works once and expires in 24 hours. If nothing arrives in a few minutes, check the spam
                    folder or send it again.
                  </p>
                </>
              ) : (
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Your account is ready. Sign in with the details you just chose.
                </p>
              )}
              {resendStatus.text && (
                <p
                  role={resendStatus.kind === 'error' ? 'alert' : 'status'}
                  className={cn(
                    'mt-3 rounded-sm border px-3 py-2 text-[13px]',
                    resendStatus.kind === 'error'
                      ? 'border-rose-200 bg-rose-50 text-rose-800'
                      : 'border-teal/30 bg-teal/10 text-teal',
                  )}
                >
                  {resendStatus.text}
                </p>
              )}
              <Button to="/login" variant="primary" arrow className="mt-6 w-full">
                Go to sign in
              </Button>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                {sentTo && (
                  <button
                    type="button"
                    onClick={resend}
                    disabled={resending}
                    className="text-sm text-teal underline-offset-4 hover:underline disabled:opacity-60"
                  >
                    {resending ? 'Sending…' : 'Resend the link'}
                  </button>
                )}
                <Link to="/" className="text-sm text-muted hover:text-teal">
                  Back to the site
                </Link>
              </div>
            </div>
          ) : (
            <>
              <p className="label-teal mt-6">Register</p>
              <h2 className="mt-2 font-display text-2xl tracking-[-0.03em] text-ink">Create your account</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Already registered?{' '}
                <Link to="/login" className="text-teal underline-offset-4 hover:underline">Sign in</Link>
              </p>

              <form onSubmit={submit} className="mt-6 space-y-4" aria-busy={busy} noValidate>
                {error && (
                  <p role="alert" className="rounded-sm border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
                    {error}
                  </p>
                )}

                <label className="block">
                  <span className="label">Full name</span>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    value={form.name}
                    onChange={setField}
                    placeholder="Dr. Soad Amr"
                    className={inputClass}
                    required
                    maxLength={50}
                    disabled={busy}
                  />
                </label>

                <label className="block">
                  <span className="label">Email address</span>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={setField}
                    placeholder="name@hospital.com"
                    className={inputClass}
                    disabled={busy}
                  />
                </label>

                <label className="block">
                  <span className="label">Phone number</span>
                  <input
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={setField}
                    placeholder="+20 100 000 0000"
                    className={inputClass}
                    maxLength={20}
                    disabled={busy}
                  />
                  <span className="mt-1.5 block text-[11.5px] text-muted/80">
                    One of the two is enough. Add both if you want us to reach you either way.
                  </span>
                </label>

                <label className="block">
                  <span className="label">Password</span>
                  <input
                    type="password"
                    name="password"
                    autoComplete="new-password"
                    value={form.password}
                    onChange={setField}
                    placeholder="At least 8 characters"
                    className={inputClass}
                    required
                    minLength={8}
                    disabled={busy}
                  />
                </label>

                <label className="block">
                  <span className="label">Confirm password</span>
                  <input
                    type="password"
                    name="confirm"
                    autoComplete="new-password"
                    value={form.confirm}
                    onChange={setField}
                    placeholder="Repeat the password"
                    className={inputClass}
                    required
                    disabled={busy}
                  />
                  {form.confirm && form.confirm !== form.password && (
                    <span className="mt-1.5 block text-[11.5px] text-sand">The two passwords do not match yet.</span>
                  )}
                </label>

                <button type="submit" className="btn-primary w-full py-3 disabled:cursor-wait disabled:opacity-60" disabled={busy}>
                  <span>{busy ? 'Creating your account…' : 'Create account'}</span>
                </button>

                <p className="text-[11.5px] leading-relaxed text-muted/80">
                  We use your account only for your details and our replies. No marketing email unless you ask for it.
                </p>
              </form>
            </>
          )}
        </Reveal>
      </div>
    </section>
  );
}
