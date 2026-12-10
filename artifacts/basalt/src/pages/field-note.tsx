import { Link } from 'wouter';
import { CausewayArt } from '@/components/causeway/CausewayArt';
import { ClosingCta } from '@/components/home/ClosingCta';
import { Arrow, Reveal } from '@/components/site/primitives';
import { routes } from '@/content/site';
import { usePageMeta } from '@/lib/meta';

const sections = [
  {
    title: 'What changed',
    body: 'In its 2026 Annual Review, the UK NCSC assesses that AI-assisted vulnerability discovery and exploit development could give attackers more opportunity to reach systems before owners patch them.',
  },
  {
    title: 'What we would check',
    body: 'Pick one public-facing service. Ask its owner for the record of the last urgent fix. When did the team learn it was exposed? Who could approve the change? When did someone independently verify it?',
  },
  {
    title: 'What the buyer receives',
    body: 'A timeline from notice to verification, the delay that mattered most, and a named owner for putting it right. An agreed follow-up checks what changed.',
  },
];

export default function FieldNote() {
  usePageMeta({
    title: 'How quickly could you fix your most exposed service? | Basalt field note',
    description:
      'A Basalt field note: AI-assisted vulnerability discovery may shorten the time between exposure and attack. One question every service owner should be able to answer.',
  });

  return (
    <>
      <article>
        <header className="pb-12 pt-10 md:pb-16 md:pt-[4.75rem]">
          <div className="container-x">
            <Link href={routes.fieldNotes} className="inline-flex items-center gap-2 text-sm text-gray-60 hover:text-ink">
              <Arrow className="h-3.5 w-3.5 rotate-180" /> All field notes
            </Link>
            <p className="eyebrow mt-10 text-gray-60">Field note / 10 Dec 2026</p>
            <h1 className="type-display mt-5 max-w-[62rem]">How quickly could you fix your most exposed service?</h1>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-gray-60">
              <span className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-signal text-[0.625rem] font-medium text-ink">
                  EL
                </span>
                Reviewed and signed by the Basalt engagement lead
              </span>
              <span>Illustrative client briefing. Based on public NCSC reporting.</span>
            </div>
          </div>
        </header>

        <div className="container-x">
          <div className="media-frame">
            <div className="media-frame-ring">
              <div className="media-frame-inner">
                <CausewayArt variant="steps" palette="dark" seed={44} highlights={3} className="aspect-[16/9] w-full md:aspect-[21/9]" />
              </div>
            </div>
          </div>
        </div>

        <div className="container-x py-16 md:py-24">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-6">
            <div className="space-y-12 lg:col-span-7 lg:col-start-3">
              {sections.map((s) => (
                <Reveal key={s.title} as="section">
                  <h2 className="type-h3">{s.title}</h2>
                  <p className="mt-4 text-[1.1875rem] leading-relaxed text-gray-60">{s.body}</p>
                </Reveal>
              ))}
              <p className="border-t border-gray-20 pt-6 text-sm text-gray-60">
                Source: NCSC Annual Review 2026, &ldquo;The impact of AI on cyber threat&rdquo;. Observations and forecasts
                are those of the source; the questions and recommendations are Basalt&rsquo;s.
              </p>
            </div>
          </div>
        </div>
      </article>

      <ClosingCta text="Want this check run on one of your services?" cta="Book a penetration test" href={routes.penTest} />
    </>
  );
}
