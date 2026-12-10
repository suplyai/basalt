import { Check } from 'lucide-react';
import { ClosingCta } from '@/components/home/ClosingCta';
import { PageHero } from '@/components/site/Layout';
import { ButtonLink, Reveal } from '@/components/site/primitives';
import { partners, routes } from '@/content/site';
import { usePageMeta } from '@/lib/meta';

const reviews: Record<string, string[]> = {
  crowdstrike: [
    'Falcon sensor coverage across endpoints and servers',
    'Who receives a detection, and how fast they act on it',
    'Containment and investigation steps rehearsed before they are needed',
  ],
  'palo-alto-networks': [
    'Firewall rules checked against what the business needs',
    'Segmentation between your most critical systems',
    'Testing what the perimeter actually lets through',
  ],
  cloudflare: [
    'Who can reach each application, and by which route',
    'Edge and access policies matched to the application’s risk',
    'Whether the origin can be reached around the edge',
  ],
  zscaler: [
    'Access policy by user, device and application',
    'Internal applications still reachable outside the policy',
    'Who owns the logs and acts on the alerts',
  ],
};

export default function Partners() {
  usePageMeta({
    title: 'Technology partners | Basalt Cyber Security',
    description:
      'Basalt is a partner of CrowdStrike, Palo Alto Networks, Cloudflare and Zscaler. We review what you have deployed against what the business needs.',
  });

  return (
    <>
      <PageHero
        eyebrow="Technology partners"
        title="Partners with the platforms you already run"
        intro="Basalt is a partner of CrowdStrike, Palo Alto Networks, Cloudflare and Zscaler. We review what you have deployed against what the business needs, then test that it holds. Advisory work is quoted separately from product licences."
      >
        <ButtonLink href={routes.contact}>Speak to a consultant</ButtonLink>
      </PageHero>

      <section className="pb-24 md:pb-36">
        <div className="container-x space-y-4 md:space-y-6">
          {partners.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.04}>
              <article id={p.id} className="grid scroll-mt-28 gap-6 rounded-[2rem] border border-gray-20 p-3 md:grid-cols-12 md:p-4">
                <div className="flex min-h-[12rem] items-center justify-center rounded-3xl bg-gray-5 p-10 md:col-span-5">
                  <img src={p.logo} alt={p.name} className="w-auto max-w-full" style={{ height: `${p.logoHeight * 1.6}rem` }} />
                </div>
                <div className="px-3 pb-4 md:col-span-7 md:px-4 md:py-6">
                  <p className="eyebrow text-gray-60">{p.name} partner</p>
                  <h2 className="type-h2 mt-3">{p.focus}</h2>
                  <p className="mt-4 text-[1.0625rem] leading-relaxed text-gray-60">{p.summary}</p>
                  <ul className="mt-6 space-y-2.5">
                    {reviews[p.id]?.map((r) => (
                      <li key={r} className="flex items-start gap-2.5">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-success" strokeWidth={2.5} />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <ClosingCta text="Get more from the tools you already pay for." />
    </>
  );
}
