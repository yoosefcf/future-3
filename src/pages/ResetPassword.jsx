import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo from '../components/Seo';
import Logo from '../components/Logo';
import Button from '../components/Button';
import { resetPassword } from '../lib/api';

const inputClass =
  'mt-1.5 block w-full rounded-sm border border-line bg-porcelain px-3 py-2.5 text-sm text-ink placeholder:text-muted/50 outline-none transition-colors focus:border-teal disabled:opacity-60';

export default function ResetPassword() {
  const { token } = useParams();
  const [form, setForm] = useState({ next: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  function setField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    if (form.next.length < 8) {
      setError('Use at least 8 characters for your new password.');
      return;
    }
    if (form.next !== form.confirm) {
      setError('The two passwords do not match.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await resetPassword(token, form.next);
      setDone(true);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="relative overflow-hidden bg-porcelain">
      <Seo
        title="New password | Future Medical"
        description="Choose a new password for your Future Medical account."
        path="/reset-password"
        noindex
      />
      <div className="pointer-events-none absolute inset-0 chart-grid opacity-40" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-teal-soft blur-3xl" aria-hidden="true" />

      <div className="page-x relative flex min-h-[540px] items-center justify-center py-14">
        <div className="w-full max-w-md rounded-lg border border-line bg-paper p-6 shadow-plate sm:p-9">
          <Logo tone="light" compact className="border-b border-line pb-5" />

          {done ? (
            <>
              <p className="label-teal mt-6">Password reset</p>
              <h1 className="mt-2 font-display text-[1.9rem] leading-tight tracking-[-0.03em] text-ink">
                Your password is changed
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Sign in with your email address and the new password you just chose.
              </p>
              <div className="mt-6">
                <Button to="/login" variant="primary" arrow className="w-full">
                  Sign in
                </Button>
              </div>
              <Link to="/" className="mt-4 inline-block text-sm text-muted hover:text-teal">
                Back to the site
              </Link>
            </>
          ) : (
            <>
              <p className="label-teal mt-6">Password reset</p>
              <h1 className="mt-2 font-display text-[1.9rem] leading-tight tracking-[-0.03em] text-ink">
                Choose a new password
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Use at least 8 characters. The link in your email works once and expires one hour after it was sent.
              </p>

              <form onSubmit={submit} className="mt-6 space-y-4" aria-busy={busy} noValidate>
                {error && (
                  <p role="alert" className="rounded-sm border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
                    {error}
                  </p>
                )}

                <label className="block">
                  <span className="label">New password</span>
                  <input
                    type="password"
                    name="next"
                    autoComplete="new-password"
                    value={form.next}
                    onChange={setField}
                    className={inputClass}
                    placeholder="At least 8 characters"
                    disabled={busy}
                  />
                </label>

                <label className="block">
                  <span className="label">Confirm new password</span>
                  <input
                    type="password"
                    name="confirm"
                    autoComplete="new-password"
                    value={form.confirm}
                    onChange={setField}
                    className={inputClass}
                    placeholder="Repeat the new password"
                    disabled={busy}
                  />
                  {form.confirm && form.confirm !== form.next && (
                    <span className="mt-1.5 block text-[11.5px] text-sand">The two passwords do not match yet.</span>
                  )}
                </label>

                <button type="submit" className="btn-primary w-full py-3 disabled:cursor-wait disabled:opacity-60" disabled={busy}>
                  <span>{busy ? 'Saving…' : 'Set new password'}</span>
                </button>
              </form>

              <Link to="/login" className="mt-5 inline-block text-sm text-muted hover:text-teal">
                Back to sign in
              </Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
