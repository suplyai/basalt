import { Check } from 'lucide-react';
import { CausewayArt, type ArtVariant } from '@/components/causeway/CausewayArt';
import { ClosingCta } from '@/components/home/ClosingCta';
import { PageHero } from '@/components/site/Layout';
import { ButtonLink, Reveal } from '@/components/site/primitives';
import { routes } from '@/content/site';
import type { PaletteName } from '@/lib/causeway';
import { usePageMeta } from '@/lib/meta';
import { cn } from '@/lib/utils';

const tiers = [
  {
    id: 'small-businesses',
    eyebrow: 'Small businesses',
    title: 'Start with one risk',
    body: 'An owner or IT partner can buy a fixed-scope email, endpoint or public website review.',
    gets: ['A short list of fixes, in order', 'A named contact at Basalt', 'A follow-up check'],
    art: { variant: 'steps' as ArtVariant, palette: 'stone' as PaletteName, seed: 4 },
  },
  {
    id: 'growing-organisations',
    eyebrow: 'Growing organisations',
    title: 'Support an in-house team',
    body: 'Test a customer portal before release. Review access and supplier dependencies.',
    gets: ['Pre-release testing', 'Access and supplier review', '90-day follow-up and incident rehearsal'],
    art: { variant: 'shore' as ArtVariant, palette: 'moss' as PaletteName, seed: 9 },
  },
  {
    id: 'enterprise-government',
    eyebrow: 'Enterprise & government',
    title: 'Appoint a continuing team',
    body: 'Name a lead and a deputy, and agree how the programme runs from the start.',
    gets: ['Testing calendar', 'Quarterly executive briefings', 'Incident exercises and specialist work packages'],
    art: { variant: 'pavement' as ArtVariant, palette: 'dark' as PaletteName, seed: 21 },
  },
];

const services: {
  id: string;
  title: string;
  body: string;
  points: string[];
  cta: { label: string; href: string };
  art: { variant: ArtVariant; palette: PaletteName; seed: number; highlights: number };
}[] = [
  {
    id: 'penetration-testing',
    title: 'Penetration testing',
    body: 'Testing for an application, API, cloud environment or AI-enabled workflow. We agree the scope and window with your authorised contact, brief the owner on the findings and record which fixes passed the retest.',
    points: ['Web applications and customer portals', 'APIs and integrations', 'Cloud environments', 'AI-enabled workflows and agents'],
    cta: { label: 'Book a penetration test', href: routes.penTest },
    art: { variant: 'steps', palette: 'dark', seed: 2, highlights: 2 },
  },
  {
    id: 'readiness',
    title: 'Incident readiness',
    body: 'Practise a realistic disruption with the people who would run it. Take finance and operations through a suspicious supplier-payment change and establish who can pause payment, verify the instruction and preserve the decision record.',
    points: ['Exercises built around your own operations', 'Decision records your board can review', 'Standby offered separately, with agreed hours and acknowledgement times'],
    cta: { label: 'Plan an exercise', href: routes.contact },
    art: { variant: 'shore', palette: 'moss', seed: 12, highlights: 1 },
  },
  {
    id: 'ai',
    title: 'AI adoption review',
    body: 'For clients adopting AI, we review what their tools can access, which decisions require a person’s approval and who can suspend them. When we use AI in our own reviews, it is only on agreed data, and a practitioner verifies material findings.',
    points: ['What each tool can reach', 'Which decisions need human approval', 'Who can switch it off, and how fast'],
    cta: { label: 'Speak to a consultant', href: routes.contact },
    art: { variant: 'organ', palette: 'stone', seed: 6, highlights: 1 },
  },
  {
    id: 'programme',
    title: 'Continuing programme',
    body: 'Start with a bounded engagement and a written outcome. Where useful, add a 90-day remediation review. For annual appointments, agree the consultant and testing days, leadership review cadence, escalation route and commercial terms.',
    points: ['A named lead and deputy', 'Testing calendar and leadership reviews', 'Escalation route agreed in advance'],
    cta: { label: 'Speak to a consultant', href: routes.contact },
    art: { variant: 'pavement', palette: 'dark', seed: 33, highlights: 3 },
  },
];

const process = [
  { title: 'Scope', body: 'Agree what is in scope, the objective and the testing window with an authorised contact.' },
  { title: 'Test', body: 'Practitioners test the way attackers work now, including AI-assisted techniques.' },
  { title: 'Brief', body: 'The owner hears the findings with evidence, priorities and a named owner for each fix.' },
  { title: 'Retest', body: 'An independent retest records which fixes passed, and a follow-up checks what changed.' },
];

export default function Services() {
  usePageMeta({
    title: 'Services | Basalt Cyber Security',
    description:
      'Penetration testing, incident readiness, AI adoption reviews and continuing security programmes for small businesses, growing organisations, enterprise and government.',
  });

  return (
    <>
      <PageHero
        eyebrow="Services"
        title="A clear first purchase at every size"
        intro="Start with one exposed service, support an in-house team, or appoint a continuing team. Every engagement names who is responsible and ends with evidence that the fixes held."
      >
        <div className="flex flex-wrap justify-center gap-3">
          <ButtonLink href={routes.contact}>Speak to a consultant</ButtonLink>
        </div>
      </PageHero>

      <section className="pb-24 md:pb-36">
        <div className="container-x grid gap-4 md:grid-cols-3 md:gap-6">
          {tiers.map((t, i) => (
            <Reveal key={t.id} delay={i * 0.06} className="scroll-mt-28" >
              <article id={t.id} className="flex h-full scroll-mt-28 flex-col overflow-hidden rounded-3xl bg-gray-5">
                <CausewayArt {...t.art} highlights={1} className="aspect-[16/10] w-full" />
                <div className="flex flex-1 flex-col p-6">
                  <p className="eyebrow text-gray-60">{t.eyebrow}</p>
                  <h2 className="type-h3 mt-3">{t.title}</h2>
                  <p className="mt-3 text-[0.9375rem] leading-relaxed text-gray-60">{t.body}</p>
                  <ul className="mt-5 space-y-2 border-t border-gray-20 pt-5">
                    {t.gets.map((g) => (
                      <li key={g} className="flex items-start gap-2.5 text-[0.9375rem]">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" strokeWidth={2.5} />
                        {g}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="pb-24 md:pb-36">
        <div className="container-x space-y-20 md:space-y-32">
          {services.map((s, i) => (
            <Reveal key={s.id}>
              <article id={s.id} className="grid scroll-mt-28 items-center gap-10 lg:grid-cols-12 lg:gap-6">
                <div className={cn('lg:col-span-5', i % 2 ? 'lg:order-2 lg:col-start-8' : '')}>
                  <h2 className="type-h1">{s.title}</h2>
                  <p className="mt-6 text-[1.0625rem] leading-relaxed text-gray-60">{s.body}</p>
                  <ul className="mt-6 space-y-2.5">
                    {s.points.map((p) => (
                      <li key={p} className="flex items-start gap-2.5">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-success" strokeWidth={2.5} />
                        {p}
                      </li>
                    ))}
                  </ul>
                  <ButtonLink href={s.cta.href} variant="outline" className="mt-8">
                    {s.cta.label}
                  </ButtonLink>
                </div>
                <div className={cn('lg:col-span-6', i % 2 ? 'lg:order-1 lg:col-start-1' : 'lg:col-start-7')}>
                  <CausewayArt {...s.art} className="aspect-[4/3] w-full rounded-[2rem]" />
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="how-we-work" className="scroll-mt-28 bg-gray-5 py-24 md:py-32">
        <div className="container-x">
          <Reveal className="max-w-[44rem]">
            <h2 className="type-h1">How every engagement runs</h2>
            <p className="text-xl-body mt-6 text-gray-60">
              The engagement lead signs the advice. The technical practitioner owns the evidence and the retest.
            </p>
          </Reveal>
          <ol className="mt-14 grid gap-4 md:grid-cols-4 md:gap-6">
            {process.map((p, i) => (
              <Reveal as="li" key={p.title} delay={i * 0.06} className="card bg-white">
                <p className="font-mono text-xs text-gray-50">0{i + 1}</p>
                <p className="type-h3 mt-10">{p.title}</p>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-gray-60">{p.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <ClosingCta text="Start with one service. Keep the team that knows it." />
    </>
  );
}
