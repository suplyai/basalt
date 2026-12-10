import { Link } from 'wouter';
import { Plus } from 'lucide-react';
import { CausewayArt } from '@/components/causeway/CausewayArt';
import { ClosingCta } from '@/components/home/ClosingCta';
import { PageHero } from '@/components/site/Layout';
import { Reveal } from '@/components/site/primitives';
import { routes } from '@/content/site';
import { usePageMeta } from '@/lib/meta';

const principles = [
  'We review threat reporting every week.',
  'We publish a note when it changes a decision for clients.',
  'Every source is dated, and observations are kept apart from forecasts.',
  'Each note records who reviewed the interpretation.',
  'Retained clients hear directly when a change affects their work.',
];

export default function FieldNotes() {
  usePageMeta({
    title: 'Field notes | Basalt Cyber Security',
    description: 'Short, dated threat briefings signed by the practitioner who reviewed the evidence.',
  });

  return (
    <>
      <PageHero
        eyebrow="Threat research"
        title="Field notes"
        intro="Short, dated notes signed by the practitioner who reviewed the evidence. Each one starts with a question a real service owner has to answer."
      />

      <section className="pb-24 md:pb-36">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-6">
          <Reveal className="lg:col-span-7">
            <Link href={routes.fieldNote} className="group block">
              <div className="relative aspect-[16/10] overflow-hidden rounded-3xl">
                <CausewayArt variant="pavement" palette="dark" seed={42} highlights={2} className="absolute inset-0 transition-transform duration-700 group-hover:scale-[1.03]" />
                <span className="icon-btn absolute bottom-4 right-4 bg-white text-ink transition-transform group-hover:scale-110">
                  <Plus className="h-5 w-5" />
                </span>
              </div>
              <h2 className="type-h3 mt-6 max-w-[34rem]">How quickly could you fix your most exposed service?</h2>
              <div className="mt-6 border-t border-gray-20 pt-4">
                <p className="text-sm text-gray-60">10 Dec 2026 / 4 minutes to read</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="tag">AI and threat</span>
                  <span className="tag">Patching</span>
                  <span className="tag">NCSC reporting</span>
                </div>
              </div>
            </Link>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-4 lg:col-start-9">
            <div className="card bg-gray-5 lg:p-8">
              <h2 className="type-h4">How the practice earns its reputation</h2>
              <ul className="mt-5 space-y-3">
                {principles.map((p) => (
                  <li key={p} className="border-t border-gray-20 pt-3 text-[0.9375rem] leading-relaxed first:border-0 first:pt-0">
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      <ClosingCta text="Want this check run on one of your services?" cta="Book a penetration test" href={routes.penTest} />
    </>
  );
}
