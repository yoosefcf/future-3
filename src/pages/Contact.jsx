import { site, whatsappLink, mailLink, telLink, mapsLink } from '../data/site';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/Reveal';
import Seo from '../components/Seo';
import { pageSeo } from '../data/seo';
import ContactForm from '../components/ContactForm';
import { ArrowUpRight, Clock, Mail, MapPin, Phone, Shield, WhatsApp } from '../components/Icons';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function isToday(days, now = new Date()) {
  const today = now.getDay();
  const parts = days.split('–').map((part) => part.trim());

  if (parts.length === 2) {
    const start = DAYS.indexOf(parts[0]);
    const end = DAYS.indexOf(parts[1]);
    if (start === -1 || end === -1) return false;
    return start <= end ? today >= start && today <= end : today >= start || today <= end;
  }

  return DAYS.indexOf(days.trim()) === today;
}

export default function Contact() {
  const methods = site.contactMethods.map((method) => ({
    ...method,
    href: method.href || whatsappLink(),
  }));

  return (
    <>
      <Seo title={pageSeo.contact.title} description={pageSeo.contact.description} path={pageSeo.contact.path} />

      <PageHeader
        index="05"
        eyebrow="Contact"
        title="Talk to our team"
        lede="Procurement specialists for hospitals, clinics and surgeons across Egypt. Call, WhatsApp or send the list — we come back with price and availability."
      />

      <section className="page-x py-12 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">

          <div>
            <Reveal className="label mb-4">Direct lines</Reveal>

            <div className="space-y-2.5">
              {methods.map((method, index) => {
                const Icon = method.kind === 'whatsapp' ? WhatsApp : method.kind === 'phone' ? Phone : Mail;
                return (
                  <Reveal key={method.id} delay={index * 90}>
                    <a
                      href={method.href}
                      target={method.kind === 'whatsapp' ? '_blank' : undefined}
                      rel={method.kind === 'whatsapp' ? 'noopener noreferrer' : undefined}
                      className="group flex items-start gap-4 rounded border border-line bg-paper p-5 transition-all duration-300 ease-soft hover:-translate-y-0.5 hover:border-teal/40 hover:shadow-plate"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-teal-soft text-teal transition-colors duration-300 group-hover:bg-teal group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="flex-1">
                        <span className="label">{method.label}</span>
                        <span className="mt-1 block font-display text-[17px] text-ink">{method.value}</span>
                        <span className="mt-1 block text-[12.5px] leading-relaxed text-muted">{method.note}</span>
                      </span>
                      <ArrowUpRight className="mt-1 h-4 w-4 text-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-teal" />
                    </a>
                  </Reveal>
                );
              })}
            </div>

            <Reveal delay={140} className="mt-8">
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-teal" />
                <p className="label text-ink">Working hours</p>
              </div>

              <div className="mt-3 overflow-hidden rounded border border-line bg-paper">
                {site.hours.map((row) => {
                  const today = isToday(row.days);
                  return (
                    <div
                      key={row.days}
                      className={`flex items-center justify-between border-b border-line px-5 py-3.5 last:border-0 ${today ? 'bg-teal-soft/50' : ''}`}
                    >
                      <span className="flex items-center gap-2.5 text-[13.5px] text-ink">
                        {today && <span className="h-1.5 w-1.5 rounded-full bg-teal" aria-hidden="true" />}
                        {row.days}
                      </span>
                      <span className={`font-mono text-[11.5px] ${today ? 'text-teal-deep' : 'text-muted'}`}>
                        {row.time}
                      </span>
                    </div>
                  );
                })}
              </div>

              <p className="mt-2.5 text-[11.5px] leading-relaxed text-muted">
                Appointments for product demos can be arranged outside these hours on request.
              </p>
            </Reveal>

            <Reveal delay={200} className="mt-8">
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-teal" />
                <p className="label text-ink">Location</p>
              </div>

              <a
                href={mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative mt-3 block overflow-hidden rounded border border-line bg-paper transition-all duration-300 hover:-translate-y-0.5 hover:border-teal/40 hover:shadow-plate"
              >
                <div className="relative h-44 chart-grid bg-porcelain">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-teal/10">
                      <span className="pulse-dot relative flex h-7 w-7 items-center justify-center rounded-full bg-teal text-white shadow-lift">
                        <MapPin className="h-3.5 w-3.5" />
                      </span>
                    </span>
                  </div>
                  <span className="absolute bottom-2.5 left-3 font-mono text-[9px] uppercase tracking-[0.18em] text-muted/70">
                    {site.location.city} · {site.location.country}
                  </span>
                  <span className="absolute right-3 top-3 flex items-center gap-1.5 rounded-sm border border-line bg-paper/95 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-teal">
                    Open maps
                    <ArrowUpRight className="h-3 w-3" />
                  </span>
                </div>

                <div className="border-t border-line px-5 py-4">
                  <p className="font-display text-[16px] text-ink">{site.location.lines[0]}</p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{site.location.note}</p>
                  <p className="mt-3 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-teal">
                    Get directions
                    <span className="h-px w-6 bg-teal transition-all duration-300 group-hover:w-10" />
                  </p>
                </div>
              </a>
            </Reveal>

            <Reveal delay={260} className="mt-6 flex items-center gap-3">
              <span className="label">Follow</span>
              {site.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-sm border border-line bg-paper px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-teal hover:text-teal"
                >
                  {social.label}
                </a>
              ))}
            </Reveal>
          </div>

          <Reveal variant="right" delay={120} className="order-first lg:order-none">
            <div className="rounded border border-line bg-paper p-6 shadow-plate sm:p-7 lg:sticky lg:top-24">
              <p className="label-teal">Request a quote</p>
              <h2 className="mt-2 font-display text-2xl tracking-[-0.02em] text-ink">Send us your list</h2>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                Product names, quantities or the procedure you are equipping for. We reply with price,
                availability and delivery time.
              </p>

              <div className="mt-6">
                <ContactForm />
              </div>

              <div className="mt-6 flex items-start gap-3 border-t border-line pt-5">
                <Shield className="mt-0.5 h-4 w-4 shrink-0 text-teal/70" />
                <p className="text-[11.5px] leading-relaxed text-muted">
                  Authorized distributor for Black &amp; Black Surgical (USA) and Trimed (Turkey) in Egypt.
                  Tender documents and compliance sheets available on request.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-line bg-paper">
        <div className="page-x flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
          <div>
            <p className="label-teal">Procurement &amp; tenders</p>
            <h2 className="mt-2 max-w-xl font-display text-[1.6rem] leading-tight tracking-[-0.02em] text-ink sm:text-3xl">
              Demo requests, compliance sheets and formal offers for international tenders.
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={mailLink} className="btn-primary">
              <Mail className="h-4 w-4" />
              Email procurement
            </a>
            <a href={telLink} className="btn-ghost">
              <Phone className="h-4 w-4 text-teal" />
              {site.phone.display}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
