import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { site, whatsappLink, mailLink, telLink } from '../../data/site';
import { useScrolled } from '../../hooks/useScrolled';
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll';
import { Cart, ChevronDown, Clock, Close, Mail, MapPin, Menu, Phone, WhatsApp } from '../Icons';
import Logo from '../Logo';
import SafeImage from '../SafeImage';
import { cn } from '../../lib/cn';
import { initialsOf } from '../../lib/user';
import { resendVerification } from '../../lib/api';
import { useSession } from '../../lib/session';
import { useCart } from '../../lib/cart';

const linkClass = (isActive) =>
  cn(
    'relative whitespace-nowrap rounded-sm px-2 py-2 text-[13.5px] transition-colors duration-300 xl:px-3',
    isActive ? 'text-teal' : 'text-ink/70 hover:text-ink',
  );

function TopLink({ to, end, children }) {
  return (
    <NavLink to={to} end={end} className={({ isActive }) => linkClass(isActive)}>
      {({ isActive }) => (
        <>
          {children}
          <span
            className={cn(
              'absolute inset-x-3 -bottom-0.5 h-[2px] origin-left bg-teal transition-transform duration-300 ease-soft',
              isActive ? 'scale-x-100' : 'scale-x-0',
            )}
          />
        </>
      )}
    </NavLink>
  );
}

function AvatarMenu({ user, onSignOut }) {
  const admin = user.role === 'admin';
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    function onDown(event) {
      if (box.current && !box.current.contains(event.target)) setOpen(false);
    }
    function onKey(event) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const itemClass =
    'flex w-full items-center gap-2 rounded-sm px-3 py-2.5 text-left text-[13px] text-ink transition-colors hover:bg-teal-soft hover:text-teal';

  return (
    <div ref={box} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={admin ? 'Account menu, signed in as admin' : 'Account menu'}
        className={cn(
          'flex items-center gap-2 rounded-full border py-1 pl-1 pr-2 text-[12.5px] text-ink transition-colors',
          open ? 'border-teal text-teal' : 'border-line hover:border-teal hover:text-teal',
        )}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-teal-soft font-mono text-[10px] tracking-[0.06em] text-teal">
          <SafeImage src={user.avatar} alt="" className="h-full w-full object-cover" fallback={initialsOf(user.name)} />
        </span>
        <span className="hidden max-w-[110px] truncate xl:block xl:max-w-[140px]">{user.name || 'Your account'}</span>
        <ChevronDown className={cn('h-3.5 w-3.5 shrink-0 transition-transform duration-300', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-56 rounded border border-line bg-paper p-1.5 shadow-plate"
        >
          <p className="px-3 pb-1.5 pt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Account</p>
          <Link role="menuitem" to="/account" className={itemClass} onClick={() => setOpen(false)}>
            Profile
          </Link>
          {admin && (
            <Link role="menuitem" to="/dashboard" className={itemClass} onClick={() => setOpen(false)}>
              Dashboard
            </Link>
          )}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onSignOut();
            }}
            className={cn(itemClass, 'mt-1 border-t border-line pt-2.5')}
          >
            Log out
          </button>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const scrolled = useScrolled(20);
  const [open, setOpen] = useState(false);
  const [verify, setVerify] = useState({ kind: 'idle', text: '' });
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { phase, user, signOut } = useSession();
  const { count } = useCart();

  useLockBodyScroll(open);
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    setVerify({ kind: 'idle', text: '' });
  }, [pathname, user?.email]);

  async function handleSignOut() {
    setOpen(false);
    await signOut();
    navigate('/');
  }

  async function handleVerify() {
    if (verify.kind === 'sending' || !user?.email) return;
    setVerify({ kind: 'sending', text: '' });
    try {
      await resendVerification(user.email);
      setVerify({ kind: 'sent', text: 'Verification link sent to your email' });
    } catch (error) {
      setVerify({ kind: 'error', text: error.message });
    }
  }

  const needsVerification = Boolean(user) && Boolean(user.email) && !user.emailVerifiedAt;
  const verifyLabel =
    verify.kind === 'sending' ? 'Sending…' : verify.kind === 'sent' ? 'Link sent' : 'Verify email';

  const isAdmin = user?.role === 'admin';

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-40 border-b bg-porcelain transition-all duration-500 ease-soft',
          scrolled ? 'border-line shadow-[0_10px_30px_-26px_rgba(10,47,48,0.6)]' : 'border-transparent',
        )}
      >
        <div className="page-x flex items-center justify-between gap-3 sm:gap-6">
          <Link
            to="/"
            className={cn(
              'flex min-w-0 shrink items-center transition-all duration-500 ease-soft',
              scrolled ? 'py-2' : 'py-3 sm:py-3.5',
            )}
            aria-label={`${site.name} — home`}
          >
            <Logo compact={scrolled} />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {site.nav.map((item) => (
              <TopLink key={item.to} to={item.to} end={item.to === '/'}>
                {item.label}
              </TopLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            {/* <Link
              to="/cart"
              className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-teal hover:text-teal"
              aria-label={count ? `Cart, ${count} items` : 'Cart'}
            >
              <Cart className="h-[18px] w-[18px]" />
              {count > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-teal px-1 font-mono text-[10px] leading-none text-white">
                  {count > 99 ? '99+' : count}
                </span>
              )}
            </Link> */}
            {phase === 'loading' ? (
              <span className="hidden h-9 w-28 rounded-full border border-line lg:block" aria-hidden="true" />
            ) : user ? (
              <>
                {needsVerification && (
                  <div className="relative hidden shrink-0 lg:block">
                    <button
                      type="button"
                      onClick={handleVerify}
                      disabled={verify.kind === 'sending'}
                      className={cn(
                        'whitespace-nowrap rounded-full border px-3.5 py-2 text-[12.5px] transition-colors disabled:opacity-60',
                        verify.kind === 'sent'
                          ? 'border-teal/40 text-teal'
                          : 'border-line text-ink hover:border-teal hover:text-teal',
                      )}
                    >
                      {verifyLabel}
                    </button>
                    {verify.kind === 'error' && (
                      <p
                        role="alert"
                        className="absolute right-0 top-full z-50 mt-2 w-56 rounded border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11.5px] leading-snug text-rose-800"
                      >
                        {verify.text}
                      </p>
                    )}
                  </div>
                )}
                <AvatarMenu user={user} onSignOut={handleSignOut} />
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden whitespace-nowrap rounded-sm px-2 py-2 text-[13px] text-ink/80 transition-colors hover:text-teal lg:block"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="hidden items-center whitespace-nowrap rounded-full border border-line px-3.5 py-2 text-[12.5px] text-ink transition-colors hover:border-teal hover:text-teal lg:inline-flex"
                >
                  Create account
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-teal hover:text-teal lg:hidden"
              aria-label="Open menu"
              aria-expanded={open}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>

      <div className={cn('fixed inset-0 z-50 lg:hidden', open ? 'pointer-events-auto' : 'pointer-events-none')} aria-hidden={!open}>
        <div
          className={cn('absolute inset-0 bg-night/40 transition-opacity duration-300', open ? 'opacity-100' : 'opacity-0')}
          onClick={() => setOpen(false)}
        />

        <div
          className={cn(
            'absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-porcelain shadow-2xl transition-transform duration-500 ease-soft',
            open ? 'translate-x-0' : 'translate-x-full',
          )}
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <Logo compact />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink"
              aria-label="Close menu"
            >
              <Close />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-5 pb-8 pt-4" aria-label="Mobile">
            <Link
              to="/cart"
              className="flex min-h-[56px] items-center justify-between rounded border border-line bg-paper px-4 py-3 text-[14px] text-ink transition-colors hover:border-teal"
            >
              <span className="flex items-center gap-2.5">
                <Cart className="h-4 w-4 text-teal" />
                Cart
              </span>
              <span className="font-mono text-[11px] text-muted">{count}</span>
            </Link>
            {user ? (
              <>
                <div className="mt-4 flex items-center gap-3 rounded border border-line bg-paper p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-teal-soft font-mono text-[11px] text-teal">
                    <SafeImage
                      src={user.avatar}
                      alt=""
                      className="h-full w-full object-cover"
                      fallback={initialsOf(user.name)}
                    />
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-[13.5px] text-ink">{user.name}</span>
                      {isAdmin && (
                        <span className="shrink-0 rounded-sm bg-teal-soft px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-teal">
                          Admin
                        </span>
                      )}
                    </span>
                    <span className="block truncate text-[11.5px] text-muted">{user.email}</span>
                  </span>
                </div>

                {needsVerification && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={handleVerify}
                      disabled={verify.kind === 'sending'}
                      className="btn-ghost w-full px-4 py-2.5 text-[12.5px] disabled:opacity-60"
                    >
                      {verifyLabel}
                    </button>
                    {verify.kind === 'error' && (
                      <p role="alert" className="mt-2 rounded-sm border border-rose-200 bg-rose-50 px-3 py-2 text-[11.5px] text-rose-800">
                        {verify.text}
                      </p>
                    )}
                    {verify.kind === 'sent' && (
                      <p role="status" className="mt-2 rounded-sm border border-teal/30 bg-teal/10 px-3 py-2 text-[11.5px] text-teal">
                        {verify.text}
                      </p>
                    )}
                  </div>
                )}

                <p className="mb-1 mt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Menu</p>
                <ul>
                  {site.nav.map((item, index) => (
                    <li key={item.label}>
                      <NavLink
                        to={item.to}
                        end={item.to === '/'}
                        className={({ isActive }) =>
                          cn(
                            'flex min-h-[56px] items-center justify-between border-b border-line py-4 font-display text-xl transition-colors',
                            isActive ? 'text-teal' : 'text-ink',
                          )
                        }
                      >
                        <span>{item.label}</span>
                        <span className="font-mono text-[10px] text-muted">0{index + 1}</span>
                      </NavLink>
                    </li>
                  ))}
                </ul>

                <p className="mb-1 mt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Account</p>
                <ul>
                  <li>
                    <NavLink
                      to="/account"
                      className={({ isActive }) =>
                        cn(
                          'flex min-h-[52px] items-center border-b border-line py-3 text-[14px] transition-colors',
                          isActive ? 'text-teal' : 'text-ink',
                        )
                      }
                    >
                      Profile
                    </NavLink>
                  </li>
                  {isAdmin && (
                    <li>
                      <NavLink
                        to="/dashboard"
                        className={({ isActive }) =>
                          cn(
                            'flex min-h-[52px] items-center border-b border-line py-3 text-[14px] transition-colors',
                            isActive ? 'text-teal' : 'text-ink',
                          )
                        }
                      >
                        Dashboard
                      </NavLink>
                    </li>
                  )}
                  <li>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex min-h-[52px] w-full items-center border-b border-line py-3 text-left text-[14px] text-ink transition-colors hover:text-teal"
                    >
                      Log out
                    </button>
                  </li>
                </ul>
              </>
            ) : (
              <>
                <p className="mb-1 mt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Menu</p>
                <ul>
                  {site.nav.map((item, index) => (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.to === '/'}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center justify-between border-b border-line py-4 font-display text-xl transition-colors',
                            isActive ? 'text-teal' : 'text-ink',
                          )
                        }
                      >
                        <span>{item.label}</span>
                        <span className="font-mono text-[10px] text-muted">0{index + 1}</span>
                      </NavLink>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex gap-2">
                  <Link to="/login" className="btn-ghost flex-1 px-4 py-2.5 text-[12.5px]">
                    Sign in
                  </Link>
                  <Link to="/register" className="btn-primary flex-1 px-4 py-2.5 text-[12.5px]">
                    <span>Create account</span>
                  </Link>
                </div>
              </>
            )}

            <p className="mb-2 mt-7 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Contact</p>
            <div className="space-y-2.5">
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn-primary w-full">
                <WhatsApp className="h-4 w-4" />
                WhatsApp {site.whatsapp.display}
              </a>
              <a href={telLink} className="btn-ghost w-full">
                <Phone />
                {site.phone.display}
              </a>
              <a href={mailLink} className="btn-ghost w-full">
                <Mail />
                {site.email}
              </a>
            </div>

            {/* <div className="mt-5 rounded border border-line bg-paper p-4">
              <p className="label mb-2">Visit</p>
              <p className="text-[13px] text-ink">{site.location.lines[0]}</p>
              <p className="mt-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                <Clock className="h-3 w-3 text-teal" />
                Sun–Thu 9:00–18:00
              </p>
            </div> */}
          </nav>
        </div>
      </div>
    </>
  );
}
