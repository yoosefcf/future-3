import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Seo from '../components/Seo';
import Reveal from '../components/Reveal';
import SafeImage from '../components/SafeImage';
import { SessionLoading } from './DashboardAccess';
import { Close, Plus } from '../components/Icons';
import { resendVerification, updateProfile } from '../lib/api';
import { cn } from '../lib/cn';
import { initialsOf } from '../lib/user';
import { useSession } from '../lib/session';

const inputClass =
  'mt-1.5 w-full rounded-sm border border-line bg-porcelain px-3 py-2.5 text-[13.5px] text-ink :text-muted/50 outline-none transition-colors focus:border-teal disabled:opacity-60';

const BIO_LIMIT = 500;
const GENDERS = [
  ['', 'Not specified'],
  ['female', 'Female'],
  ['male', 'Male'],
  ['other', 'Other'],
];
const LABELS = [
  ['home', 'Home'],
  ['work', 'Work'],
  ['other', 'Other'],
];

const emptyProfile = { name: '', phone: '', dateOfBirth: '', gender: '', bio: '' };
const emptyPassword = { current: '', next: '', confirm: '' };
const emptyAddress = { label: 'home', fullName: '', phone: '', street: '', city: '', country: '', postalCode: '', isDefault: false };

function dateValue(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

function formFrom(user) {
  return {
    name: user?.name || '',
    phone: user?.phone || '',
    dateOfBirth: dateValue(user?.dateOfBirth),
    gender: user?.gender || '',
    bio: user?.bio || '',
  };
}

function addressesFrom(user) {
  return (user?.addresses || []).map((address) => ({
    label: address.label || 'home',
    fullName: address.fullName || '',
    phone: address.phone || '',
    street: address.street || '',
    city: address.city || '',
    country: address.country || '',
    postalCode: address.postalCode || '',
    isDefault: Boolean(address.isDefault),
  }));
}

function monthAndYear(value) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

function profileProblem(form) {
  const name = form.name.trim();
  if (name.length < 2) return 'Enter your name, at least 2 characters.';
  if (name.length > 50) return 'Your name cannot be longer than 50 characters.';
  if (form.phone.trim().length > 20) return 'The phone number cannot be longer than 20 characters.';
  if (form.bio.trim().length > BIO_LIMIT) return `Keep the bio under ${BIO_LIMIT} characters.`;
  return '';
}

function addressProblem(addresses) {
  const index = addresses.findIndex(
    (address) =>
      !address.fullName.trim() || !address.phone.trim() || !address.street.trim() || !address.city.trim() || !address.country.trim(),
  );
  if (index === -1) return '';
  return `Address ${index + 1} needs a full name, phone, street, city and country.`;
}

function passwordProblem(password) {
  if (!password.current) return 'Enter your current password.';
  if (password.next.length < 8) return 'The new password needs at least 8 characters.';
  if (password.next === password.current) return 'Choose a password different from the current one.';
  if (password.next !== password.confirm) return 'The two new passwords do not match.';
  return '';
}

function cleanAddress(address) {
  return {
    label: address.label,
    fullName: address.fullName.trim(),
    phone: address.phone.trim(),
    street: address.street.trim(),
    city: address.city.trim(),
    country: address.country.trim(),
    postalCode: address.postalCode.trim(),
    isDefault: Boolean(address.isDefault),
  };
}

function Status({ status }) {
  if (!status.text) return null;
  const tone =
    status.kind === 'error'
      ? 'border-rose-200 bg-rose-50 text-rose-800'
      : status.kind === 'saved'
        ? 'border-teal/30 bg-teal/10 text-teal'
        : 'border-line bg-porcelain text-muted';
  return (
    <p role={status.kind === 'error' ? 'alert' : 'status'} className={cn('rounded-sm border px-3 py-2 text-[13px]', tone)}>
      {status.text}
    </p>
  );
}

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-muted/80">{hint}</span>}
    </label>
  );
}

export default function Account() {
  const { phase, user, reload, write, changePassword, mergeUser, signOut } = useSession();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(emptyProfile);
  const [addresses, setAddresses] = useState([]);
  const [addressesTouched, setAddressesTouched] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [profileStatus, setProfileStatus] = useState({ kind: 'idle', text: '' });
  const [busyProfile, setBusyProfile] = useState(false);
  const [password, setPassword] = useState(emptyPassword);
  const [passwordStatus, setPasswordStatus] = useState({ kind: 'idle', text: '' });
  const [busyPassword, setBusyPassword] = useState(false);
  const [signOutBusy, setSignOutBusy] = useState(false);
  const [verify, setVerify] = useState({ kind: 'idle', text: '' });

  useEffect(() => {
    let alive = true;
    setLoading(true);
    reload()
      .then((next) => {
        if (!alive) return;
        setProfile(next);
        setForm(formFrom(next));
        setAddresses(addressesFrom(next));
        setAddressesTouched(false);
        setLoadError('');
      })
      .catch((error) => {
        if (alive) setLoadError(error.message);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [reload]);

  if (phase === 'loading' || phase === 'error') return <SessionLoading />;
  if (!user) return <Navigate to="/login" replace />;

  function setField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function setAddressField(index, event) {
    const { name, value, type, checked } = event.target;
    setAddresses((current) =>
      current.map((address, position) => {
        if (position !== index) {
          return name === 'isDefault' && checked ? { ...address, isDefault: false } : address;
        }
        return { ...address, [name]: type === 'checkbox' ? checked : value };
      }),
    );
    setAddressesTouched(true);
  }

  function addAddress() {
    setAddresses((current) => [...current, { ...emptyAddress, isDefault: current.length === 0 }]);
    setAddressesTouched(true);
  }

  function removeAddress(index) {
    setAddresses((current) => current.filter((_, position) => position !== index));
    setAddressesTouched(true);
  }

  async function saveProfile(event) {
    event.preventDefault();
    if (busyProfile) return;
    const problem = profileProblem(form) || (addressesTouched ? addressProblem(addresses) : '');
    if (problem) {
      setProfileStatus({ kind: 'error', text: problem });
      return;
    }

    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim() || null,
      dateOfBirth: form.dateOfBirth || null,
      gender: form.gender || null,
      bio: form.bio.trim(),
    };
    if (addressesTouched) payload.addresses = addresses.map(cleanAddress);

    setBusyProfile(true);
    setProfileStatus({ kind: 'saving', text: 'Saving…' });
    try {
      const result = await write(updateProfile, payload);
      const saved = result?.data;
      if (saved) {
        setProfile(saved);
        setForm(formFrom(saved));
        setAddresses(addressesFrom(saved));
        setAddressesTouched(false);
        mergeUser(saved);
      }
      setProfileStatus({ kind: 'saved', text: 'Profile updated.' });
    } catch (error) {
      setProfileStatus({ kind: 'error', text: error.message });
    } finally {
      setBusyProfile(false);
    }
  }

  async function savePassword(event) {
    event.preventDefault();
    if (busyPassword) return;
    const problem = passwordProblem(password);
    if (problem) {
      setPasswordStatus({ kind: 'error', text: problem });
      return;
    }
    setBusyPassword(true);
    setPasswordStatus({ kind: 'saving', text: 'Saving…' });
    try {
      await changePassword(password.current, password.next);
      setPassword(emptyPassword);
      setPasswordStatus({ kind: 'saved', text: 'Password changed. You stay signed in on this device.' });
    } catch (error) {
      setPasswordStatus({ kind: 'error', text: error.message });
    } finally {
      setBusyPassword(false);
    }
  }

  async function handleVerify() {
    if (verify.kind === 'sending' || !identity?.email) return;
    setVerify({ kind: 'sending', text: '' });
    try {
      await resendVerification(identity.email);
      setVerify({ kind: 'sent', text: 'Verification link sent to your email.' });
    } catch (problem) {
      setVerify({ kind: 'error', text: problem.message });
    }
  }

  async function handleSignOut() {
    setSignOutBusy(true);
    try {
      await signOut();
    } finally {
      setSignOutBusy(false);
    }
  }

  const identity = profile || user;
  const memberSince = monthAndYear(identity.createdAt);
  const verified = Boolean(identity.emailVerifiedAt);
  const bioLeft = BIO_LIMIT - form.bio.length;

  return (
    <section className="relative overflow-hidden bg-porcelain">
      <Seo title="Your profile | Future Medical" description="Your Future Medical account details." path="/account" noindex />
      <div className="pointer-events-none absolute inset-0 chart-grid opacity-30" aria-hidden="true" />

      <div className="page-x relative py-10 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
          <div>
            <p className="label-teal">Your account</p>
            <h1 className="mt-2 font-display text-[2rem] leading-tight tracking-[-0.035em] text-ink sm:text-[2.6rem]">
              Profile
            </h1>
          </div>
          <p className="max-w-sm text-[13px] leading-relaxed text-muted">
            The details the team sees when they answer you. Changes save straight to your account.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start">
          <Reveal className="rounded border border-line bg-paper p-5 shadow-plate lg:sticky lg:top-24">
            <div className="flex items-center gap-4">
              <SafeImage
                src={identity.avatar}
                alt=""
                className="h-14 w-14 shrink-0 rounded-full border border-line object-cover"
                fallback={
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-teal/40 bg-teal-soft font-mono text-[13px] tracking-[0.08em] text-teal">
                    {initialsOf(identity.name)}
                  </span>
                }
              />
              <div className="min-w-0">
                <p className="truncate font-display text-lg leading-tight text-ink">{identity.name || 'Your account'}</p>
                <p className="mt-1 truncate text-[12.5px] text-muted">{identity.email}</p>
              </div>
            </div>

            <dl className="mt-5 space-y-3 border-t border-line pt-4 text-[12.5px]">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Role</dt>
                <dd className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-teal">
                  {identity.role === 'admin' ? 'Admin' : 'Customer'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Email</dt>
                <dd className={verified ? 'text-ink' : 'text-sand'}>{verified ? 'Verified' : 'Not verified'}</dd>
              </div>
              {!verified && identity.email && (
                <div>
                  <button
                    type="button"
                    onClick={handleVerify}
                    disabled={verify.kind === 'sending'}
                    className={cn(
                      'w-full rounded-sm border px-3 py-2 text-[12px] transition-colors disabled:opacity-60',
                      verify.kind === 'sent'
                        ? 'border-teal/40 text-teal'
                        : 'border-line text-ink hover:border-teal hover:text-teal',
                    )}
                  >
                    {verify.kind === 'sending' ? 'Sending…' : verify.kind === 'sent' ? 'Link sent' : 'Verify email'}
                  </button>
                  {verify.text && (
                    <p
                      role={verify.kind === 'error' ? 'alert' : 'status'}
                      className={cn(
                        'mt-2 rounded-sm border px-2.5 py-1.5 text-[11.5px] leading-snug',
                        verify.kind === 'error'
                          ? 'border-rose-200 bg-rose-50 text-rose-800'
                          : 'border-teal/30 bg-teal/10 text-teal',
                      )}
                    >
                      {verify.text}
                    </p>
                  )}
                </div>
              )}
              {memberSince && (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">Member since</dt>
                  <dd className="text-ink">{memberSince}</dd>
                </div>
              )}
            </dl>

            <div className="mt-5 flex flex-col gap-2 border-t border-line pt-4">
              {identity.role === 'admin' && (
                <Link to="/dashboard" className="btn-ghost w-full px-4 py-2 text-[12.5px]">
                  Product dashboard
                </Link>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signOutBusy}
                className="btn-ghost w-full px-4 py-2 text-[12.5px] disabled:cursor-wait disabled:opacity-60"
              >
                {signOutBusy ? 'Signing out…' : 'Log out'}
              </button>
            </div>
          </Reveal>

          <div className="space-y-6">
            <Reveal delay={60} className="rounded border border-line bg-paper p-5 shadow-plate sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl tracking-[-0.02em] text-ink">Profile details</h2>
                  <p className="mt-1 text-[12.5px] text-muted">Name, date of birth and the address you order to.</p>
                </div>
                {loading && <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Loading</span>}
              </div>

              {loadError ? (
                <div className="mt-5 rounded-sm border border-rose-200 bg-rose-50 px-3 py-2 text-[13px] text-rose-800">
                  {loadError}
                </div>
              ) : (
                <form onSubmit={saveProfile} className="mt-5 space-y-4" aria-busy={busyProfile} noValidate>
                  <Status status={profileStatus} />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Full name">
                      <input
                        type="text"
                        name="name"
                        autoComplete="name"
                        value={form.name}
                        onChange={setField}
                        className={inputClass}
                        maxLength={50}
                        required
                        disabled={busyProfile || loading}
                      />
                    </Field>

                    {/* Phone is suspended for now. The saved number is kept on the account and sent back unchanged. Uncomment this field to bring it back.
                    <Field label="Phone">
                      <input
                        type="tel"
                        name="phone"
                        autoComplete="tel"
                        value={form.phone}
                        onChange={setField}
                        className={inputClass}
                        ="+20 100 000 0000"
                        maxLength={20}
                        disabled={busyProfile || loading}
                      />
                    </Field>
                    */}

                    <Field label="Date of birth">
                      <input
                        type="date"
                        name="dateOfBirth"
                        autoComplete="bday"
                        value={form.dateOfBirth}
                        onChange={setField}
                        className={inputClass}
                        disabled={busyProfile || loading}
                      />
                    </Field>

                    <Field label="Gender">
                      <select
                        name="gender"
                        value={form.gender}
                        onChange={setField}
                        className={inputClass}
                        disabled={busyProfile || loading}
                      >
                        {GENDERS.map(([value, text]) => (
                          <option key={value || 'none'} value={value}>
                            {text}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>

                  <Field label="Email address" hint="The email on the account cannot be changed here.">
                    <input type="email" value={identity.email || ''} className={inputClass} readOnly />
                  </Field>

                  <Field label="Bio" hint={`${bioLeft} characters left`}>
                    <textarea
                      name="bio"
                      value={form.bio}
                      onChange={setField}
                      rows={4}
                      maxLength={BIO_LIMIT}
                      className={inputClass}
                      disabled={busyProfile || loading}
                    />
                  </Field>

                  <div className="border-t border-line pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="label">Delivery addresses</p>
                        <p className="mt-1 text-[12.5px] text-muted">Saved with your profile and reused on orders.</p>
                      </div>
                      <button
                        type="button"
                        onClick={addAddress}
                        disabled={busyProfile || loading}
                        className="btn-ghost px-4 py-2 text-[12.5px] disabled:opacity-60"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add address
                      </button>
                    </div>

                    {addresses.length === 0 && (
                      <p className="mt-4 rounded-sm border border-dashed border-line px-3 py-4 text-[13px] text-muted">
                        No address saved yet.
                      </p>
                    )}

                    <div className="mt-4 space-y-4">
                      {addresses.map((address, index) => (
                        <div key={index} className="rounded border border-line bg-porcelain p-4">
                          <div className="flex items-center justify-between gap-3">
                            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                              Address {index + 1}
                            </p>
                            <button
                              type="button"
                              onClick={() => removeAddress(index)}
                              disabled={busyProfile}
                              className="flex items-center gap-1 text-[12px] text-muted transition-colors hover:text-rose-300 disabled:opacity-60"
                            >
                              <Close className="h-3 w-3" />
                              Remove
                            </button>
                          </div>

                          <div className="mt-3 grid gap-3 sm:grid-cols-2">
                            <Field label="Label">
                              <select
                                name="label"
                                value={address.label}
                                onChange={(event) => setAddressField(index, event)}
                                className={inputClass}
                                disabled={busyProfile}
                              >
                                {LABELS.map(([value, text]) => (
                                  <option key={value} value={value}>
                                    {text}
                                  </option>
                                ))}
                              </select>
                            </Field>

                            <Field label="Recipient name">
                              <input
                                type="text"
                                name="fullName"
                                value={address.fullName}
                                onChange={(event) => setAddressField(index, event)}
                                className={inputClass}
                                disabled={busyProfile}
                              />
                            </Field>

                            <Field label="Phone">
                              <input
                                type="tel"
                                name="phone"
                                value={address.phone}
                                onChange={(event) => setAddressField(index, event)}
                                className={inputClass}
                                maxLength={20}
                                disabled={busyProfile}
                              />
                            </Field>

                            <Field label="Street">
                              <input
                                type="text"
                                name="street"
                                value={address.street}
                                onChange={(event) => setAddressField(index, event)}
                                className={inputClass}
                                disabled={busyProfile}
                              />
                            </Field>

                            <Field label="City">
                              <input
                                type="text"
                                name="city"
                                value={address.city}
                                onChange={(event) => setAddressField(index, event)}
                                className={inputClass}
                                disabled={busyProfile}
                              />
                            </Field>

                            <Field label="Country">
                              <input
                                type="text"
                                name="country"
                                value={address.country}
                                onChange={(event) => setAddressField(index, event)}
                                className={inputClass}
                                disabled={busyProfile}
                              />
                            </Field>

                            <Field label="Postal code">
                              <input
                                type="text"
                                name="postalCode"
                                value={address.postalCode}
                                onChange={(event) => setAddressField(index, event)}
                                className={inputClass}
                                disabled={busyProfile}
                              />
                            </Field>

                            <label className="flex items-end gap-2 pb-2.5 text-[12.5px] text-muted">
                              <input
                                type="checkbox"
                                name="isDefault"
                                checked={address.isDefault}
                                onChange={(event) => setAddressField(index, event)}
                                className="h-4 w-4 accent-[#00b4cc]"
                                disabled={busyProfile}
                              />
                              Default address
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
                    <button
                      type="submit"
                      className="btn-primary px-6 py-2.5 text-[13px] disabled:cursor-wait disabled:opacity-60"
                      disabled={busyProfile || loading}
                    >
                      <span>{busyProfile ? 'Saving…' : 'Save changes'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setForm(formFrom(profile));
                        setAddresses(addressesFrom(profile));
                        setAddressesTouched(false);
                        setProfileStatus({ kind: 'idle', text: '' });
                      }}
                      disabled={busyProfile || loading}
                      className="text-[13px] text-muted hover:text-teal disabled:opacity-60"
                    >
                      Reset
                    </button>
                  </div>
                </form>
              )}
            </Reveal>

            <Reveal delay={120} className="rounded border border-line bg-paper p-5 shadow-plate sm:p-6">
              <h2 className="font-display text-xl tracking-[-0.02em] text-ink">Password</h2>
              <p className="mt-1 text-[12.5px] text-muted">At least 8 characters. You stay signed in after the change.</p>

              <form onSubmit={savePassword} className="mt-5 space-y-4" aria-busy={busyPassword} noValidate>
                <Status status={passwordStatus} />

                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Current password">
                    <input
                      type="password"
                      autoComplete="current-password"
                      value={password.current}
                      onChange={(event) => setPassword((current) => ({ ...current, current: event.target.value }))}
                      className={inputClass}
                      disabled={busyPassword}
                    />
                  </Field>

                  <Field label="New password">
                    <input
                      type="password"
                      autoComplete="new-password"
                      value={password.next}
                      onChange={(event) => setPassword((current) => ({ ...current, next: event.target.value }))}
                      className={inputClass}
                      disabled={busyPassword}
                    />
                  </Field>

                  <Field label="Confirm new password">
                    <input
                      type="password"
                      autoComplete="new-password"
                      value={password.confirm}
                      onChange={(event) => setPassword((current) => ({ ...current, confirm: event.target.value }))}
                      className={inputClass}
                      disabled={busyPassword}
                    />
                  </Field>
                </div>

                <button
                  type="submit"
                  className="btn-ghost px-6 py-2.5 text-[13px] disabled:cursor-wait disabled:opacity-60"
                  disabled={busyPassword}
                >
                  {busyPassword ? 'Changing…' : 'Change password'}
                </button>
              </form>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
