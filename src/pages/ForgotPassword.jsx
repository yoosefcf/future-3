import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import Logo from '../components/Logo';
import Button from '../components/Button';
import OtpInput from '../components/OtpInput';
import { requestPasswordReset, requestPhoneResetCode, resetPassword, verifyPhoneResetCode } from '../lib/api';
import { cn } from '../lib/cn';

const inputClass =
  'mt-1.5 block w-full rounded-sm border border-line bg-porcelain px-3 py-2.5 text-sm text-ink :text-muted/50 outline-none transition-colors focus:border-teal disabled:opacity-60';

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

function Notice({ kind, text }) {
  if (!text) return null;
  return (
    <p
      role={kind === 'error' ? 'alert' : 'status'}
      className={cn(
        'rounded-sm border px-3 py-2 text-sm',
        kind === 'error' ? 'border-rose-200 bg-rose-50 text-rose-800' : 'border-teal/30 bg-teal/10 text-teal',
      )}
    >
      {text}
    </p>
  );
}

export default function ForgotPassword() {
  const [mode, setMode] = useState('email');

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [step, setStep] = useState('phone');
  const [phoneError, setPhoneError] = useState('');
  const [phoneNotice, setPhoneNotice] = useState('');
  const [phoneBusy, setPhoneBusy] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (step !== 'code' || seconds <= 0) return undefined;
    const timer = setTimeout(() => setSeconds((current) => current - 1), 1000);
    return () => clearTimeout(timer);
  }, [step, seconds]);

  async function submitEmail(event) {
    event.preventDefault();
    if (busy) return;
    const address = email.trim();
    if (!EMAIL_PATTERN.test(address)) {
      setError('Enter a valid email address, for example name@hospital.com.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await requestPasswordReset(address);
      setDone(true);
    } catch (problem) {
      if (problem.status === 404) setDone(true);
      else setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  async function sendCode(event) {
    event.preventDefault();
    if (phoneBusy) return;
    const number = phone.trim();
    if (number.replace(/[^0-9]/g, '').length < 8) {
      setPhoneError('Enter your full phone number, including the country code.');
      return;
    }
    setPhoneBusy(true);
    setPhoneError('');
    try {
      await requestPhoneResetCode(number);
      setPhoneNotice('');
      setSeconds(0);
      setStep('code');
    } catch (problem) {
      if (problem.status === 404) setStep('code');
      else setPhoneError(problem.message);
    } finally {
      setPhoneBusy(false);
    }
  }

  async function submitCode(event) {
    event.preventDefault();
    if (phoneBusy) return;
    if (code.trim().length < 4) {
      setPhoneError('Enter the code we sent on WhatsApp.');
      return;
    }
    setPhoneBusy(true);
    setPhoneError('');
    try {
      const result = await verifyPhoneResetCode(phone.trim(), code.trim());
      const token = (result && result.data && result.data.resetToken) || (result && result.resetToken) || '';
      if (!token) {
        setPhoneError('The code was accepted but no reset token came back. Try again.');
        return;
      }
      setResetToken(token);
      setStep('password');
    } catch (problem) {
      setPhoneError(problem.message);
    } finally {
      setPhoneBusy(false);
    }
  }

  async function resendCode() {
    if (seconds > 0 || phoneBusy) return;
    setPhoneBusy(true);
    setPhoneError('');
    setPhoneNotice('');
    try {
      await requestPhoneResetCode(phone.trim());
      setCode('');
      setSeconds(60);
      setPhoneNotice('A new code is on its way on WhatsApp.');
    } catch (problem) {
      setPhoneError(problem.message);
    } finally {
      setPhoneBusy(false);
    }
  }

  async function submitNewPassword(event) {
    event.preventDefault();
    if (phoneBusy) return;
    if (password.length < 8) {
      setPhoneError('Use at least 8 characters for your new password.');
      return;
    }
    if (password !== confirm) {
      setPhoneError('The two passwords do not match.');
      return;
    }
    setPhoneBusy(true);
    setPhoneError('');
    try {
      await resetPassword(resetToken, password);
      setStep('done');
    } catch (problem) {
      setPhoneError(problem.message);
    } finally {
      setPhoneBusy(false);
    }
  }

  function restartPhone() {
    setStep('phone');
    setCode('');
    setResetToken('');
    setPassword('');
    setConfirm('');
    setPhoneError('');
    setPhoneNotice('');
    setSeconds(0);
  }

  const switchClass = (active) =>
    cn(
      'flex-1 rounded-full px-4 py-2 text-[12.5px] transition-colors',
      active ? 'bg-teal text-white' : 'text-muted hover:text-ink',
    );

  return (
    <section className="relative overflow-hidden bg-porcelain">
      <Seo
        title="Forgot password | Future Medical"
        description="Reset your Future Medical password by email or by phone."
        path="/forgot-password"
        noindex
      />
      <div className="pointer-events-none absolute inset-0 chart-grid opacity-40" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-teal-soft blur-3xl" aria-hidden="true" />

      <div className="page-x relative flex min-h-[540px] items-center justify-center py-14">
        <div className="w-full max-w-md rounded-lg border border-line bg-paper p-6 shadow-plate sm:p-9">
          <Logo tone="light" compact className="border-b border-line pb-5" />

          {/* Reset by phone is suspended for now. Uncomment this tab strip and the phone steps below to bring it back.
          <div className="mt-6 flex gap-1 rounded-full border border-line p-1" role="tablist" aria-label="Reset by">
            <button type="button" role="tab" aria-selected={mode === 'email'} onClick={() => setMode('email')} className={switchClass(mode === 'email')}>
              By email
            </button>
            <button type="button" role="tab" aria-selected={mode === 'phone'} onClick={() => setMode('phone')} className={switchClass(mode === 'phone')}>
              By phone
            </button>
          </div>
          */}

          {mode === 'email' ? (
            done ? (
              <>
                <p className="label-teal mt-6">Password reset</p>
                <h1 className="mt-2 font-display text-[1.9rem] leading-tight tracking-[-0.03em] text-ink">Check your email</h1>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  If that address has a Future Medical account, the reset link is on its way to it.
                </p>
                <p className="mt-3 rounded-sm border border-line bg-porcelain px-3 py-2 text-[13px] leading-relaxed text-muted">
                  The link works once and expires one hour after it was sent. If nothing arrives, look in the spam folder,
                  or check the address you entered.
                </p>
                <div className="mt-6">
                  <Button to="/login" variant="primary" arrow className="w-full">
                    Back to sign in
                  </Button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDone(false);
                    setEmail('');
                    setError('');
                  }}
                  className="mt-4 text-sm text-muted transition-colors hover:text-teal"
                >
                  Use another address
                </button>
              </>
            ) : (
              <>
                <p className="label-teal mt-6">Password reset</p>
                <h1 className="mt-2 font-display text-[1.9rem] leading-tight tracking-[-0.03em] text-ink">
                  Forgot your password?
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Enter the email address on your account and we will send a link to choose a new password.
                </p>

                <form onSubmit={submitEmail} className="mt-6 space-y-4" aria-busy={busy} noValidate>
                  {error && (
                    <p role="alert" className="rounded-sm border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
                      {error}
                    </p>
                  )}

                  <label className="block">
                    <span className="label">Email address</span>
                    <input
                      type="email"
                      autoComplete="username"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className={inputClass}
                      disabled={busy}
                    />
                  </label>

                  <button type="submit" className="btn-primary w-full py-3 disabled:cursor-wait disabled:opacity-60" disabled={busy}>
                    <span>{busy ? 'Sending…' : 'Send the reset link'}</span>
                  </button>
                </form>

                <Link to="/login" className="mt-5 inline-block text-sm text-muted hover:text-teal">
                  Back to sign in
                </Link>
              </>
            )
          ) : (
            /* Phone reset steps are suspended for now. Uncomment the tab strip above and this block to bring them back.

            step === 'done' ? (
            <>
              <p className="label-teal mt-6">Password reset</p>
              <h1 className="mt-2 font-display text-[1.9rem] leading-tight tracking-[-0.03em] text-ink">Your password is changed</h1>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Sign in with your phone number and the new password you just chose.
              </p>
              <div className="mt-6">
                <Button to="/login" variant="primary" arrow className="w-full">
                  Back to sign in
                </Button>
              </div>
            </>
          ) : step === 'code' ? (
            <>
              <p className="label-teal mt-6">Password reset</p>
              <h1 className="mt-2 font-display text-[1.9rem] leading-tight tracking-[-0.03em] text-ink">Enter the code</h1>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                We sent a code on WhatsApp to <span className="text-ink">{phone.trim()}</span>. It expires in five minutes.
              </p>

              <form onSubmit={submitCode} className="mt-6 space-y-4" aria-busy={phoneBusy} noValidate>
                <Notice kind="error" text={phoneError} />
                <Notice kind="info" text={phoneNotice} />

                <div>
                  <span className="label">Code from WhatsApp</span>
                  <OtpInput value={code} onChange={setCode} disabled={phoneBusy} />
                </div>

                <button
                  type="submit"
                  className="btn-primary w-full py-3 disabled:cursor-wait disabled:opacity-60"
                  disabled={phoneBusy || code.replace(/\D/g, '').length < 6}
                >
                  <span>{phoneBusy ? 'Checking…' : 'Continue'}</span>
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={resendCode}
                    disabled={phoneBusy || seconds > 0}
                    className="text-[13px] text-teal underline-offset-4 transition-colors hover:underline disabled:text-muted disabled:no-underline"
                  >
                    {seconds > 0 ? `Resend code in ${seconds}s` : 'Resend code'}
                  </button>
                </div>
              </form>

              <button type="button" onClick={restartPhone} className="mt-4 text-sm text-muted transition-colors hover:text-teal">
                Use another number
              </button>
            </>
          ) : step === 'password' ? (
            <>
              <p className="label-teal mt-6">Password reset</p>
              <h1 className="mt-2 font-display text-[1.9rem] leading-tight tracking-[-0.03em] text-ink">Choose a new password</h1>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Use at least 8 characters. Your phone number is confirmed, so this takes effect straight away.
              </p>

              <form onSubmit={submitNewPassword} className="mt-6 space-y-4" aria-busy={phoneBusy} noValidate>
                <Notice kind="error" text={phoneError} />

                <label className="block">
                  <span className="label">New password</span>
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className={inputClass}
                    ="At least 8 characters"
                    disabled={phoneBusy}
                  />
                </label>

                <label className="block">
                  <span className="label">Confirm new password</span>
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(event) => setConfirm(event.target.value)}
                    className={inputClass}
                    ="Repeat the new password"
                    disabled={phoneBusy}
                  />
                  {confirm && confirm !== password && (
                    <span className="mt-1.5 block text-[11.5px] text-sand">The two passwords do not match yet.</span>
                  )}
                </label>

                <button type="submit" className="btn-primary w-full py-3 disabled:cursor-wait disabled:opacity-60" disabled={phoneBusy}>
                  <span>{phoneBusy ? 'Saving…' : 'Set the new password'}</span>
                </button>
              </form>
            </>
          ) : (
            <>
              <p className="label-teal mt-6">Password reset</p>
              <h1 className="mt-2 font-display text-[1.9rem] leading-tight tracking-[-0.03em] text-ink">Reset by phone</h1>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Enter the phone number on your account and we will send a code on WhatsApp.
              </p>

              <form onSubmit={sendCode} className="mt-6 space-y-4" aria-busy={phoneBusy} noValidate>
                <Notice kind="error" text={phoneError} />

                <label className="block">
                  <span className="label">Phone number</span>
                  <input
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    className={inputClass}
                    ="+20 100 000 0000"
                    disabled={phoneBusy}
                  />
                </label>

                <button type="submit" className="btn-primary w-full py-3 disabled:cursor-wait disabled:opacity-60" disabled={phoneBusy}>
                  <span>{phoneBusy ? 'Sending…' : 'Send the code'}</span>
                </button>
              </form>

              <Link to="/login" className="mt-5 inline-block text-sm text-muted hover:text-teal">
                Back to sign in
              </Link>
            </>
            */
            null
          )}
        </div>
      </div>
    </section>
  );
}
