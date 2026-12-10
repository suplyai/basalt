import { Link } from 'wouter';
import { accreditations, contact, routes } from '@/content/site';
import { LogoMark } from './Logo';

const columns: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: 'Services',
    links: [
      { label: 'Penetration testing', href: '/services#penetration-testing' },
      { label: 'Incident readiness', href: '/services#readiness' },
      { label: 'AI adoption review', href: '/services#ai' },
      { label: 'Continuing programme', href: '/services#programme' },
      { label: 'Technology partners', href: routes.partners },
    ],
  },
  {
    title: 'Who we help',
    links: [
      { label: 'Small businesses', href: '/services#small-businesses' },
      { label: 'Growing organisations', href: '/services#growing-organisations' },
      { label: 'Enterprise and government', href: '/services#enterprise-government' },
    ],
  },
  {
    title: 'Practice',
    links: [
      { label: 'Team', href: routes.team },
      { label: 'Field notes', href: routes.fieldNotes },
      { label: 'How we work', href: '/services#how-we-work' },
    ],
  },
  {
    title: 'Get in touch',
    links: [
      { label: 'Speak to a consultant', href: routes.contact },
      { label: 'Book a penetration test', href: routes.penTest },
      { label: 'Under attack? Get help', href: routes.underAttack },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-gray-5">
      <div className="container-x">
        <div className="border-t border-gray-20 pt-16 md:pt-20">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="type-h2 max-w-[27rem]">Tested where you are exposed. Here until the fixes hold.</p>
            </div>
            <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 lg:col-span-7">
              {columns.map((col) => (
                <div key={col.title}>
                  <p className="border-b border-gray-20 pb-3 text-sm text-gray-50">{col.title}</p>
                  <ul className="mt-4 space-y-2.5">
                    {col.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className="text-sm transition-colors hover:text-gray-50">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          <section aria-labelledby="accreditations-title" className="mt-20 border-t border-gray-20 pt-8">
            <h2 id="accreditations-title" className="text-sm text-gray-50">
              Accreditations
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {accreditations.map((a) => (
                <li
                  key={a.id}
                  className="flex items-center gap-2.5 rounded-2xl border border-gray-20 bg-white px-3.5 py-3.5 md:gap-3 md:px-4 last:col-span-2 sm:last:col-span-1"
                >
                  {a.badge ? (
                    <img src={a.badge} alt="" className="h-10 w-auto shrink-0" />
                  ) : (
                    <AccreditationSeal className="h-8 w-8 shrink-0 text-ink md:h-9 md:w-9" />
                  )}
                  <span className="min-w-0">
                    <span className="block text-[0.875rem] font-medium leading-snug text-ink">{a.name}</span>
                    <span className="mt-0.5 block text-xs leading-snug text-gray-50">
                      {a.reference ? `${a.detail} · ${a.reference}` : a.detail}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-8 flex flex-col gap-4 border-t border-gray-20 py-6 text-sm text-gray-50 md:flex-row md:items-center md:justify-between">
            <p className="flex items-center gap-2.5">
              <LogoMark className="h-4 w-5 text-ink" />
              Basalt Cyber Security. Based in {contact.location}.
            </p>
            <p>&copy; {new Date().getFullYear()} Basalt Cyber Security. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

/** Hexagonal seal with a tick: a neutral stand-in until official badge artwork is supplied. */
function AccreditationSeal({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" aria-hidden className={className}>
      <path d="M18 2.5 31.4 10.25V25.75L18 33.5 4.6 25.75V10.25Z" fill="currentColor" />
      <path d="M18 6.6 27.85 12.3V23.7L18 29.4 8.15 23.7V12.3Z" fill="none" stroke="#fff" strokeOpacity="0.22" />
      <path d="M12.6 18.3 16.3 22 23.6 14.4" fill="none" stroke="#45ED7D" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
