import Button from '../components/Button';
import Reveal from '../components/Reveal';
import Seo from '../components/Seo';
import { pageSeo } from '../data/seo';

export default function NotFound() {
  return (
    <section className="page-x flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
      <Seo
        title={pageSeo.notFound.title}
        description={pageSeo.notFound.description}
        path="/404"
        noindex
      />
      <Reveal as="p" className="font-mono text-[11px] uppercase tracking-[0.24em] text-teal">Error 404</Reveal>
      <Reveal as="h1" delay={80} className="mt-4 font-display text-4xl tracking-[-0.03em] text-ink sm:text-5xl">
        This page doesn't exist
      </Reveal>
      <Reveal as="p" delay={140} className="mt-4 max-w-md text-[14px] leading-relaxed text-muted">
        The link may be old or has changed. Head back home, or get in touch and we will point you the right way.
      </Reveal>
      <Reveal delay={200} className="mt-8 flex gap-3">
        <Button to="/" variant="primary" arrow>
          Back home
        </Button>
        <Button to="/contact" variant="ghost">
          Contact us
        </Button>
      </Reveal>
    </section>
  );
}
