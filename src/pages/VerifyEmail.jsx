import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo from '../components/Seo';
import Logo from '../components/Logo';
import Button from '../components/Button';
import { verifyEmailToken } from '../lib/api';
import { useSession } from '../lib/session';

export default function VerifyEmail() {
  const { token } = useParams();
  const { user, reload } = useSession();
  const [state, setState] = useState({ phase: 'checking', message: '' });
  const attempted = useRef('');

  useEffect(() => {
    if (!token || attempted.current === token) return;
    attempted.current = token;
    verifyEmailToken(token)
      .then((result) => {
        setState({ phase: 'done', message: result.message || 'Email verified successfully' });
        if (user) reload().catch(() => {});
      })
      .catch((error) => {
        setState({ phase: 'failed', message: error.message });
      });
  }, [token, user, reload]);

  const checking = state.phase === 'checking';
  const done = state.phase === 'done';
  const title = checking ? 'Checking your link' : done ? 'Your email is verified' : 'This link cannot be used';

  return (
    <section className="relative overflow-hidden bg-porcelain">
      <Seo
        title="Email verification | Future Medical"
        description="Confirm your Future Medical email address."
        path="/verify-email"
        noindex
      />
      <div className="pointer-events-none absolute inset-0 chart-grid opacity-40" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-teal-soft blur-3xl" aria-hidden="true" />

      <div className="page-x relative flex min-h-[540px] items-center justify-center py-14">
        <div className="w-full max-w-md rounded-lg border border-line bg-paper p-6 shadow-plate sm:p-9">
          <Logo tone="light" compact className="border-b border-line pb-5" />

          <p className="label-teal mt-6">Email verification</p>
          <h1 className="mt-2 font-display text-[1.9rem] leading-tight tracking-[-0.03em] text-ink">{title}</h1>

          {checking && (
            <p className="mt-3 text-sm leading-relaxed text-muted">
              One moment while we confirm this address with the server.
            </p>
          )}

          {done && (
            <>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Thank you, your address is confirmed. Sign in with your email and password to continue.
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
          )}

          {state.phase === 'failed' && (
            <>
              <p role="alert" className="mt-4 rounded-sm border border-rose-200 bg-rose-50 px-3 py-2 text-[13px] text-rose-800">
                {state.message}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                A verification link works once and expires 24 hours after it was sent. If you have already confirmed
                this address, sign in instead.
              </p>
              <div className="mt-6">
                <Button to="/login" variant="primary" arrow className="w-full">
                  Go to sign in
                </Button>
              </div>
              <Link to="/register" className="mt-4 inline-block text-sm text-muted hover:text-teal">
                Register again with another address
              </Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
