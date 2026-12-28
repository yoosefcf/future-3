import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Seo from '../components/Seo';
import Logo from '../components/Logo';
import { useSession } from '../lib/session';

const inputClass = 'mt-2 block w-full rounded-sm border border-line bg-porcelain px-3 py-2.5 text-sm text-ink outline-none focus:border-teal';

export function AccessPanel({ title, description, path = '/dashboard', children }) {
  return (
    <section className="page-x flex min-h-[590px] items-center justify-center bg-porcelain py-12 lg:py-16">
      <Seo title={`${title} | Future Medical`} description={description} path={path} noindex />
      <div className="w-full max-w-md rounded border border-line bg-paper p-6 sm:p-9">
        <Logo tone="light" compact className="border-b border-line pb-5" />
        <p className="label-teal mt-6">Product dashboard</p>
        <h1 className="mt-2 font-display text-3xl tracking-[-0.04em] text-ink sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
        {children}
      </div>
    </section>
  );
}

export function SessionLoading() {
  const { phase, notice, restore } = useSession();
  const failed = phase === 'error';
  return (
    <AccessPanel title={failed ? 'Could not check your session' : 'Checking your session'} description={failed ? notice : 'One moment while we check dashboard access.'}>
      {failed && <button type="button" onClick={restore} className="btn-primary mt-5"><span>Try again</span></button>}
    </AccessPanel>
  );
}

export function SignOutButton({ disabled = false }) {
  const { signOut } = useSession();
  const [busy, setBusy] = useState(false);
  return (
    <button type="button" disabled={disabled || busy} className="btn-ghost disabled:cursor-wait disabled:opacity-60" onClick={async () => {
      setBusy(true);
      try { await signOut(); } finally { setBusy(false); }
    }}>
      {busy ? 'Signing out…' : 'Log out'}
    </button>
  );
}

export function DashboardGate({ children }) {
  const { phase, user } = useSession();
  if (phase === 'loading' || phase === 'error') return <SessionLoading />;
  if (!user) return <Navigate to="/dashboard/login" replace />;
  if (user.role !== 'admin') {
    return (
      <AccessPanel
        title="This page is for admins"
        description="The product dashboard belongs to the admin account. Yours is a customer account, so there is nothing to manage here. The products, catalogs and your profile work as usual."
      >
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <Link to="/products" className="btn-primary px-4 py-2 text-[12.5px]">
            <span>Browse products</span>
          </Link>
          <Link to="/account" className="text-sm text-teal underline-offset-4 hover:underline">Your profile</Link>
          <SignOutButton />
        </div>
      </AccessPanel>
    );
  }
  return children;
}

export function DashboardLogin() {
  const { phase, user, notice, signIn } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [hideNotice, setHideNotice] = useState(false);

  if (phase === 'loading' || phase === 'error') return <SessionLoading />;
  if (user) return <Navigate to={user.role === 'admin' ? '/dashboard' : '/account'} replace />;

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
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
    <AccessPanel
      title="Sign in"
      description="Use your Future Medical account to manage the product catalog."
      path="/dashboard/login"
    >
      <form onSubmit={submit} className="mt-6 space-y-4" aria-busy={busy}>
        {(error || (!hideNotice && notice)) && <p role="alert" className="rounded-sm border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">{error || notice}</p>}
        <label className="block">
          <span className="label">Email</span>
          <input type="text" inputMode="email" autoComplete="username" autoCapitalize="none" spellCheck={false} value={email} onChange={(event) => setEmail(event.target.value)} className={inputClass} required disabled={busy} />
        </label>
        <label className="block">
          <span className="label">Password</span>
          <input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className={inputClass} required disabled={busy} />
        </label>
        <button type="submit" className="btn-primary w-full py-3 disabled:cursor-wait disabled:opacity-60" disabled={busy}>
          <span>{busy ? 'Signing in…' : 'Sign in'}</span>
        </button>
        <Link to="/forgot-password" className="inline-block text-sm text-teal underline-offset-4 hover:underline">
          Forgot your password?
        </Link>
      </form>
      <Link to="/products" className="mt-5 inline-block border-t border-line pt-4 text-sm text-muted hover:text-teal">Back to products</Link>
    </AccessPanel>
  );
}
