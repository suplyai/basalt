import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu, X } from 'lucide-react';
import { isGroup, nav, routes, type NavGroup } from '@/content/site';
import { cn } from '@/lib/utils';
import { Logo } from './Logo';
import { Arrow } from './primitives';

function UnderAttackLink({ className }: { className?: string }) {
  return (
    <Link href={routes.underAttack} className={cn('btn btn-outline', className)}>
      <span className="relative flex h-2 w-2" aria-hidden>
        <span className="absolute inset-0 animate-ping rounded-full bg-error opacity-60 motion-reduce:hidden" />
        <span className="relative h-2 w-2 rounded-full bg-error" />
      </span>
      Under attack? Get help
    </Link>
  );
}

function PenTestLink({ className }: { className?: string }) {
  return (
    <Link href={routes.penTest} className={cn('btn btn-primary-sm', className)}>
      Book a penetration test
    </Link>
  );
}

function MegaPanel({ group, onNavigate }: { group: NavGroup; onNavigate: () => void }) {
  return (
    <div className="container-x grid grid-cols-12 gap-6 py-8">
      <div className="col-span-8">
        <p className="mb-5 text-sm text-gray-50">{group.label}</p>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
          {group.links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={onNavigate}
                className="group block rounded-2xl p-3 -ml-3 transition-colors hover:bg-gray-5"
              >
                <span className="flex items-center gap-2 text-[1.0625rem]">
                  {l.label}
                  <Arrow className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                </span>
                {l.description && <span className="mt-1 block text-sm text-gray-60">{l.description}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      {group.feature && (
        <Link
          href={group.feature.href}
          onClick={onNavigate}
          className="group col-span-4 flex flex-col justify-between rounded-3xl bg-moss-10 p-6 transition-colors hover:bg-moss-20"
        >
          <div>
            <p className="eyebrow text-gray-60">{group.feature.eyebrow}</p>
            <p className="type-h4 mt-3">{group.feature.title}</p>
          </div>
          <span className="mt-8 inline-flex items-center gap-2 text-sm font-medium">
            {group.feature.cta} <Arrow />
          </span>
        </Link>
      )}
    </div>
  );
}

export function SiteHeader() {
  const [location] = useLocation();
  const [open, setOpen] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);
  // Hover opens a panel, so a click that follows straight after must not toggle it shut again.
  const hoverOpenedAt = useRef(0);

  useEffect(() => {
    setOpen(null);
    setMobileOpen(false);
  }, [location]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const openGroup = nav.find((n) => isGroup(n) && n.label === open) as NavGroup | undefined;

  const scheduleClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(null), 140);
  };
  const cancelClose = () => window.clearTimeout(closeTimer.current);

  return (
    <>
      <a
        href="#main"
        className="btn btn-primary-sm sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]"
      >
        Skip to content
      </a>
      <header
        className={cn(
          'sticky top-0 z-50 bg-white transition-[border-color] duration-300',
          scrolled || open ? 'border-b border-gray-10' : 'border-b border-transparent',
        )}
        onMouseLeave={scheduleClose}
        onMouseEnter={cancelClose}
      >
        <div className="container-x flex h-[4.5rem] items-center gap-6">
          <Logo />

          <nav aria-label="Main" className="mx-auto hidden lg:block">
            <ul className="flex items-center gap-1">
              {nav.map((item) =>
                isGroup(item) ? (
                  <li key={item.label}>
                    <button
                      type="button"
                      className={cn(
                        'flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[0.9375rem] transition-colors hover:bg-gray-5',
                        open === item.label && 'bg-gray-5',
                      )}
                      aria-expanded={open === item.label}
                      onClick={() => {
                        const justHovered = Date.now() - hoverOpenedAt.current < 600;
                        setOpen((v) => (v === item.label && !justHovered ? null : item.label));
                      }}
                      onMouseEnter={() => {
                        cancelClose();
                        if (open !== item.label) hoverOpenedAt.current = Date.now();
                        setOpen(item.label);
                      }}
                    >
                      {item.label}
                      <ChevronDown
                        className={cn('h-3.5 w-3.5 transition-transform duration-200', open === item.label && 'rotate-180')}
                      />
                    </button>
                  </li>
                ) : (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onMouseEnter={() => setOpen(null)}
                      className={cn(
                        'block rounded-full px-3.5 py-2 text-[0.9375rem] transition-colors hover:bg-gray-5',
                        location.startsWith(item.href) && 'bg-gray-5',
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <UnderAttackLink className="hidden md:inline-flex" />
            <PenTestLink className="hidden md:inline-flex" />
            <button
              type="button"
              className="icon-btn -mr-2 lg:hidden"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Both urgent routes stay visible on small screens. */}
        <div className="container-x flex gap-2 pb-3 md:hidden">
          <UnderAttackLink className="flex-1 px-2 text-[0.8125rem]" />
          <PenTestLink className="flex-1 px-2 text-[0.8125rem]" />
        </div>

        <AnimatePresence>
          {openGroup && (
            <motion.div
              key="panel"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-x-0 top-full hidden border-b border-gray-10 bg-white lg:block"
            >
              <MegaPanel group={openGroup} onNavigate={() => setOpen(null)} />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              key="mobile"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-x-0 bottom-0 top-[7.25rem] overflow-y-auto bg-white md:top-[4.5rem] lg:hidden"
            >
              <nav aria-label="Mobile" className="container-x py-6">
                <ul className="divide-y divide-gray-10">
                  {nav.map((item) =>
                    isGroup(item) ? (
                      <li key={item.label} className="py-5">
                        <p className="mb-3 text-sm text-gray-50">{item.label}</p>
                        <ul className="space-y-3">
                          {item.links.map((l) => (
                            <li key={l.href}>
                              <Link href={l.href} className="block text-[1.375rem] leading-tight tracking-[-0.02em]">
                                {l.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </li>
                    ) : (
                      <li key={item.href} className="py-5">
                        <Link href={item.href} className="block text-[1.375rem] leading-tight tracking-[-0.02em]">
                          {item.label}
                        </Link>
                      </li>
                    ),
                  )}
                </ul>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence>
        {openGroup && (
          <motion.div
            key="scrim"
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setOpen(null)}
            className="fixed inset-0 z-40 hidden bg-[rgba(140,137,136,0.5)] backdrop-blur-sm lg:block"
          />
        )}
      </AnimatePresence>
    </>
  );
}
