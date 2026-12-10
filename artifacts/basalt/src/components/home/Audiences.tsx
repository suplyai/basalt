import { Link } from 'wouter';
import { CausewayArt, type ArtVariant } from '@/components/causeway/CausewayArt';
import { DiagonalArrow, Reveal } from '@/components/site/primitives';
import type { PaletteName } from '@/lib/causeway';
import { cn } from '@/lib/utils';

type Audience = {
  eyebrow: string;
  title: string;
  body: string;
  href: string;
  tone: 'light' | 'dark' | 'moss';
  span: string;
  art: { variant: ArtVariant; palette: PaletteName; seed: number; highlights: number };
};

const audiences: Audience[] = [
  {
    eyebrow: 'Small businesses',
    title: 'Start with one risk',
    body: 'An owner or IT partner buys a fixed-scope email, endpoint or public website review. Leave with a short list of fixes, a named contact and a follow-up check.',
    href: '/services#small-businesses',
    tone: 'light',
    span: 'lg:col-span-5',
    art: { variant: 'steps', palette: 'stone', seed: 4, highlights: 1 },
  },
  {
    eyebrow: 'Growing organisations',
    title: 'Support an in-house team',
    body: 'Test a customer portal before release. Review access and supplier dependencies. A 90-day follow-up verifies fixes and rehearses the decisions the team would face during an incident.',
    href: '/services#growing-organisations',
    tone: 'dark',
    span: 'lg:col-span-7',
    art: { variant: 'shore', palette: 'dark', seed: 9, highlights: 2 },
  },
  {
    eyebrow: 'Enterprise & government',
    title: 'Appoint a continuing team',
    body: 'Name a lead and a deputy. Agree a testing calendar, quarterly executive briefings, incident exercises and any specialist work packages the tender requires.',
    href: '/services#enterprise-government',
    tone: 'dark',
    span: 'lg:col-span-7',
    art: { variant: 'pavement', palette: 'dark', seed: 21, highlights: 3 },
  },
  {
    eyebrow: 'Teams adopting AI',
    title: 'Know what your AI can reach',
    body: 'Review what your AI tools can access, which decisions need a person’s approval, and who can suspend them when something goes wrong.',
    href: '/services#ai',
    tone: 'moss',
    span: 'lg:col-span-5',
    art: { variant: 'organ', palette: 'moss', seed: 14, highlights: 1 },
  },
];

const toneClass = {
  light: 'bg-gray-5 text-ink',
  dark: 'bg-moss-90 text-white',
  moss: 'bg-moss-10 text-ink',
};

export function Audiences() {
  return (
    <section aria-labelledby="audiences-title" className="pb-24 md:pb-36">
      <div className="container-x">
        <Reveal className="max-w-[40rem]">
          <h2 id="audiences-title" className="type-h1">
            A clear first purchase at every size
          </h2>
          <p className="text-xl-body mt-6 text-gray-60">
            Start small and grow the relationship, or appoint a named team from day one.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-4 md:mt-16 md:gap-6 lg:grid-cols-12">
          {audiences.map((a, i) => (
            <Reveal key={a.title} delay={(i % 2) * 0.08} className={a.span}>
              <Link
                href={a.href}
                className={cn(
                  'card group relative flex h-full min-h-[22rem] flex-col overflow-hidden md:min-h-[24rem]',
                  toneClass[a.tone],
                )}
              >
                <CausewayArt
                  {...a.art}
                  className={cn(
                    'absolute inset-x-0 bottom-0 h-[48%] transition-transform duration-700 ease-out group-hover:scale-[1.03]',
                    '[mask-image:linear-gradient(to_bottom,transparent,#000_55%)]',
                    'md:inset-y-0 md:left-auto md:right-0 md:h-auto md:w-[52%]',
                    'md:[mask-image:linear-gradient(to_right,transparent,#000_55%)]',
                  )}
                />
                <div className="relative max-w-[19rem] md:max-w-[48%]">
                  <p className={cn('eyebrow', a.tone === 'dark' ? 'text-white/60' : 'text-gray-60')}>{a.eyebrow}</p>
                  <h3 className="type-h3 mt-3">{a.title}</h3>
                  <p className={cn('mt-4 text-[0.9375rem] leading-snug', a.tone === 'dark' ? 'text-white/80' : 'text-gray-60')}>
                    {a.body}
                  </p>
                </div>
                <span
                  className={cn(
                    'icon-btn relative mt-auto',
                    a.tone === 'dark' ? 'bg-white text-ink' : 'bg-ink text-white',
                    'group-hover:scale-110',
                  )}
                  aria-hidden
                >
                  <DiagonalArrow />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
