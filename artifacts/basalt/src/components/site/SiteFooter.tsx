import { Link } from 'wouter';
import { contact, routes } from '@/content/site';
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

          <div className="mt-20 flex flex-col gap-4 border-t border-gray-20 py-6 text-sm text-gray-50 md:flex-row md:items-center md:justify-between">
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
