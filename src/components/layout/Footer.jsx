import { Link } from 'react-router-dom';
import { site, mailLink, whatsappLink, telLink } from '../../data/site';
import { brands } from '../../data/brands';
import { Clock, Mail, MapPin, Phone, WhatsApp } from '../Icons';
import Logo from '../Logo';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-night text-white/60">
      <div className="pointer-events-none absolute inset-0 opacity-[0.07] dot-grid" aria-hidden="true" />

      <div className="page-x relative grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-3">
          <Logo tone="dark" className="mb-5" />
          <p className="max-w-sm text-[13px] leading-relaxed">
            Official distributor of globally recognized medical brands in Egypt, supplying surgical
            instruments, implants and healthcare solutions to hospitals and clinics nationwide.
          </p>
          <div className="mt-5 flex items-center gap-4 text-[12px]">
            {site.socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="border-b border-white/20 pb-0.5 transition-colors hover:border-teal-tint hover:text-white"
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          <h3 className="mb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">Site</h3>
          <ul className="space-y-2.5 text-[13px]">
            {site.nav.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="transition-colors hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h3 className="mb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">Brands</h3>
          <ul className="space-y-2.5 text-[13px]">
            {brands.map((brand) => (
              <li key={brand.id}>{brand.name}</li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h3 className="mb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">Visit</h3>
          <ul className="space-y-3 text-[13px]">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-tint" />
              <span>
                {site.location.city}, {site.location.country}
                <span className="block text-[11px] text-white/35">{site.location.note}</span>
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-teal-tint" />
              <span>
                {site.hours[0].days}
                <span className="block text-[11px] text-white/35">{site.hours[0].time}</span>
              </span>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="mb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">Contact</h3>
          <ul className="space-y-2.5 text-[13px]">
            <li>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 transition-colors hover:text-white">
                <WhatsApp className="h-4 w-4 shrink-0 text-teal-tint" />
                WhatsApp
              </a>
            </li>
            <li>
              <a href={telLink} className="flex items-center gap-2.5 transition-colors hover:text-white">
                <Phone className="h-4 w-4 shrink-0 text-teal-tint" />
                {site.phone.display}
              </a>
            </li>
            <li>
              <a href={mailLink} className="flex items-center gap-2.5 transition-colors hover:text-white">
                <Mail className="h-4 w-4 shrink-0 text-teal-tint" />
                <span className="text-[12px]">{site.email}</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="page-x flex flex-col items-center justify-between gap-2 py-5 font-mono text-[10px] uppercase tracking-[0.14em] sm:flex-row">
          <p>© {year} {site.name}</p>
          <p className="flex items-center gap-4 text-white/30">
            <span>Authorized distributor · Black &amp; Black Surgical · Trimed</span>
            <Link to="/dashboard" className="text-white/40 transition-colors hover:text-white">
              Dashboard
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
