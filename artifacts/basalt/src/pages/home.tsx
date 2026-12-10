import { Audiences } from '@/components/home/Audiences';
import { ClosingCta } from '@/components/home/ClosingCta';
import { FieldNoteBento } from '@/components/home/FieldNoteBento';
import { HelpAndReadiness } from '@/components/home/HelpAndReadiness';
import { Hero } from '@/components/home/Hero';
import { HowItWorks } from '@/components/home/HowItWorks';
import { PartnersContext } from '@/components/home/PartnersContext';
import { PartnerStrip } from '@/components/home/PartnerStrip';
import { PracticeBand } from '@/components/home/PracticeBand';
import { TeamCards } from '@/components/home/TeamCards';
import { WhyCards } from '@/components/home/WhyCards';
import { ButtonLink, Reveal } from '@/components/site/primitives';
import { routes } from '@/content/site';
import { usePageMeta } from '@/lib/meta';

export default function Home() {
  usePageMeta({
    title: 'Basalt Cyber Security: penetration testing and incident readiness, Northern Ireland',
    description:
      'Basalt tests where you are exposed and stays with your team until the fixes hold. Penetration testing, incident readiness and continuing security programmes, from small businesses to government departments.',
  });

  return (
    <>
      <Hero />
      <PartnerStrip />
      <WhyCards />
      <PracticeBand />
      <HowItWorks />
      <Audiences />

      <section aria-labelledby="team-title" className="pb-24 md:pb-36">
        <div className="container-x">
          <Reveal className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
            <div className="max-w-[44rem]">
              <h2 id="team-title" className="type-h1">
                Put the people doing the work in view
              </h2>
              <p className="text-xl-body mt-6 text-gray-60">
                Seniority is tangible when the person who assessed the risk can defend the conclusion to your board,
                then answer the engineer&rsquo;s question afterwards.
              </p>
            </div>
            <ButtonLink href={routes.team} variant="outline" className="self-start md:self-auto">
              Meet the team
            </ButtonLink>
          </Reveal>
          <TeamCards />
        </div>
      </section>

      <FieldNoteBento />
      <PartnersContext />
      <HelpAndReadiness />
      <ClosingCta />
    </>
  );
}
