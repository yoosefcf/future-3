import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Seo from '../components/Seo';
import Logo from '../components/Logo';
import Reveal from '../components/Reveal';
import { homePathFor } from '../lib/user';
import { useSession } from '../lib/session';

const inputClass =
  'mt-2 block w-full rounded-sm border border-line bg-porcelain px-3 py-2.5 text-sm text-ink placeholder:text-muted/50 outline-none transition-colors focus:border-teal disabled:opacity-60';

export default function SignIn() {
  const { user, notice, signIn } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [hideNotice, setHideNotice] = useState(false);

  if (user) return <Navigate to={homePathFor(user)} replace />;

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    setError('');
    setHideNotice(true);
    try {
      await signIn(email.trim(), password);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="relative overflow-hidden bg-porcelain">
      <Seo
        title="Sign in | Future Medical"
        description="Sign in to your Future Medical account."
        path="/login"
      />
      <div className="pointer-events-none absolute inset-0 chart-grid opacity-40" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-teal-soft blur-3xl" aria-hidden="true" />

      <div className="page-x relative grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_460px] lg:items-start lg:gap-16 lg:py-20">
        <div>
          <Reveal as="p" className="label-teal">Your account</Reveal>
          <Reveal
            as="h1"
            delay={80}
            className="mt-4 max-w-xl font-display text-[2.3rem] leading-[1.02] tracking-[-0.035em] text-ink sm:text-5xl lg:text-[3.4rem]"
          >
            Welcome back
          </Reveal>
          <Reveal as="p" delay={140} className="mt-5 max-w-lg text-[15px] leading-relaxed text-muted sm:text-base">
            Sign in to review your details, update your delivery address or change your password.
          </Reveal>

          <Reveal delay={200} className="mt-10 max-w-lg border-t border-line pt-6">
            <p className="text-[14.5px] text-ink">New to Future Medical?</p>
            <p className="mt-1 text-[13.5px] leading-relaxed text-muted">
              Create an account in a minute, or keep browsing the catalog without one.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
              <Link to="/register" className="text-teal underline-offset-4 hover:underline">Create an account</Link>
              <Link to="/products" className="text-muted hover:text-teal">Browse products</Link>
            </div>
          </Reveal>

          <Reveal as="p" delay={240} className="mt-8 font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted/80">
            Need help with your account? <Link to="/contact" className="text-teal underline-offset-4 hover:underline">Contact us</Link>
          </Reveal>
        </div>

        <Reveal delay={80} className="rounded-lg border border-line bg-paper p-6 shadow-plate sm:p-8">
          <Logo tone="light" compact className="border-b border-line pb-5" />
          <p className="label-teal mt-6">Sign in</p>
          <h2 className="mt-2 font-display text-2xl tracking-[-0.03em] text-ink">Your account</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">Use the email address you registered with.</p>

          <form onSubmit={submit} className="mt-6 space-y-4" aria-busy={busy} noValidate>
            {(error || (!hideNotice && notice)) && (
              <p role="alert" className="rounded-sm border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
                {error || notice}
              </p>
            )}

            <label className="block">
              <span className="label">Email or phone</span>
              <input
                type="text"
                inputMode="email"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={inputClass}
                placeholder="name@hospital.com or 0100 000 0000"
                required
                disabled={busy}
              />
            </label>

            <label className="block">
              <span className="label">Password</span>
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={inputClass}
                placeholder="Your password"
                required
                disabled={busy}
              />
            </label>

            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-[12px] text-muted transition-colors hover:text-teal">
                Forgot your password?
              </Link>
            </div>

            <button type="submit" className="btn-primary w-full py-3 disabled:cursor-wait disabled:opacity-60" disabled={busy}>
              <span>{busy ? 'Signing in…' : 'Sign in'}</span>
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
