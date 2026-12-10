import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'wouter';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

/** Scrolls to the top on navigation, or to the #hash target when there is one. */
function ScrollManager() {
  const [location] = useLocation();
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash) {
      // Wait a frame so the new page has rendered.
      requestAnimationFrame(() => {
        const el = document.getElementById(decodeURIComponent(hash));
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [location]);
  return null;
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-white">
      <ScrollManager />
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

/** The centred page opening used on every inner page. */
export function PageHero({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="pb-16 pt-12 text-center md:pb-24 md:pt-[4.75rem]">
      <div className="container-x">
        {eyebrow && <p className="eyebrow mb-6 text-gray-60">{eyebrow}</p>}
        <h1 className="type-display mx-auto max-w-[60rem]">{title}</h1>
        {intro && <div className="text-xl-body mx-auto mt-6 max-w-[48rem] text-gray-60">{intro}</div>}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}
