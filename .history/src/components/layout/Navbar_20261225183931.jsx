import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { site, whatsappLink, mailLink, telLink } from "../../data/site";
import { useScrolled } from "../../hooks/useScrolled";
import { useLockBodyScroll } from "../../hooks/useLockBodyScroll";
import { useAuth } from "../../context/AuthContext"; // 👈 أضفنا
import { Clock, Close, Mail, MapPin, Menu, Phone, WhatsApp } from "../Icons";
import Button from "../Button";
import Logo from "../Logo";
import { cn } from "../../lib/cn";

export default function Navbar() {
  const scrolled = useScrolled(20);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { user, logout, isAdmin } = useAuth(); // 👈 أضفنا

  useLockBodyScroll(open);
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function handleLogout() {
    logout();
    setOpen(false);
  }

  return (
    <>
      {/* Top Bar */}
      <div className="hidden border-b border-white/10 bg-night text-white/60 md:block">
        <div className="page-x flex h-9 items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
          <p className="flex items-center gap-2">
            <MapPin className="h-3 w-3 text-teal-tint" />
            {site.location.city}, {site.location.country}
            <span className="mx-2 h-3 w-px bg-paper/15" aria-hidden="true" />
            <Clock className="h-3 w-3 text-teal-tint" />
            Sun–Thu 9:00–18:00
          </p>
          <div className="flex items-center gap-5">
            <a href={telLink} className="transition-colors hover:text-white">
              {site.phone.display}
            </a>
            <a href={mailLink} className="transition-colors hover:text-white">
              {site.email}
            </a>
            {site.socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header
        className={cn(
          "sticky top-0 z-40 border-b bg-porcelain/90 backdrop-blur-md transition-all duration-500 ease-soft",
          scrolled
            ? "border-line shadow-[0_10px_30px_-26px_rgba(10,47,48,0.6)]"
            : "border-transparent",
        )}
      >
        <div className="page-x flex items-center justify-between gap-6">
          <Link
            to="/"
            className={cn(
              "flex shrink-0 items-center transition-all duration-500 ease-soft",
              scrolled ? "py-2" : "py-3.5",
            )}
            aria-label={`${site.name} — home`}
          >
            <Logo compact={scrolled} />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {site.nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  cn(
                    "relative rounded-sm px-3 py-2 text-[13.5px] transition-colors duration-300",
                    isActive ? "text-teal" : "text-ink/70 hover:text-ink",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    <span
                      className={cn(
                        "absolute inset-x-3 -bottom-0.5 h-[2px] origin-left bg-teal transition-transform duration-300 ease-soft",
                        isActive ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2 rounded-sm border border-line px-3 py-2 text-[12.5px] text-ink transition-colors hover:border-teal hover:text-teal sm:flex"
            >
              <WhatsApp className="h-4 w-4 text-teal" />
              {site.whatsapp.display}
            </a>
            <Button
              to="/contact"
              variant="primary"
              className="hidden md:inline-flex"
              arrow
            >
              Request a quote
            </Button>

            {/* 👇 أزرار الدخول/الخروج (Desktop) */}
            {user ? (
              <div className="hidden items-center gap-2 sm:flex">
                {isAdmin && (
                  <Link
                    to="/dashboard"
                    className="rounded-sm border border-teal/30 bg-teal/5 px-3 py-2 text-[12.5px] text-teal transition-colors hover:border-teal hover:bg-teal/10"
                  >
                    Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-sm border border-line px-3 py-2 text-[12.5px] text-ink transition-colors hover:border-sand hover:text-sand"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden rounded-sm border border-line px-3 py-2 text-[12.5px] text-ink transition-colors hover:border-teal hover:text-teal sm:block"
              >
                Login
              </Link>
            )}

            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-sm border border-line text-ink transition-colors hover:border-teal hover:text-teal lg:hidden"
              aria-label="Open menu"
              aria-expanded={open}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!open}
      >
        <div
          className={cn(
            "absolute inset-0 bg-night/40 transition-opacity duration-300",
            open ? "opacity-100" : "opacity-0",
          )}
          onClick={() => setOpen(false)}
        />

        <div
          className={cn(
            "absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-porcelain shadow-2xl transition-transform duration-500 ease-soft",
            open ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <Logo compact />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex h-10 w-10 items-center justify-center rounded-sm border border-line text-ink"
              aria-label="Close menu"
            >
              <Close />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-5 py-5" aria-label="Mobile">
            <ul>
              {site.nav.map((item, index) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === "/"}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center justify-between border-b border-line py-4 font-display text-xl transition-colors",
                        isActive ? "text-teal" : "text-ink",
                      )
                    }
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-[10px] text-muted">
                      0{index + 1}
                    </span>
                  </NavLink>
                </li>
              ))}
            </ul>

            {/* 👇 أزرار الدخول/الخروج (Mobile) */}
            <div className="mt-5 border-y border-line py-5">
              {user ? (
                <>
                  {isAdmin && (
                    <Link
                      to="/dashboard"
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between border-b border-line py-3 text-[13.5px] text-teal"
                    >
                      <span>Dashboard</span>
                      <span className="font-mono text-[10px] text-muted">
                        Admin
                      </span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-3 w-full rounded-sm border border-line px-3 py-2.5 text-[13px] text-ink transition-colors hover:border-sand hover:text-sand"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="btn-primary w-full"
                >
                  Login
                </Link>
              )}
            </div>

            <div className="mt-7 space-y-2.5">
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary w-full"
              >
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

            <div className="mt-6 rounded border border-line bg-paper p-4">
              <p className="label mb-2">Visit</p>
              <p className="text-[13px] text-ink">{site.location.lines[0]}</p>
              <p className="mt-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                <Clock className="h-3 w-3 text-teal" />
                Sun–Thu 9:00–18:00
              </p>
            </div>
          </nav>
        </div>
      </div>
    </>
  );
}
