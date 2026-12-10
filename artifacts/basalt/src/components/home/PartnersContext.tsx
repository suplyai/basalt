import { Link } from 'wouter';
import { partners, routes } from '@/content/site';
import { ButtonLink, Reveal } from '@/components/site/primitives';

/** Partner marks shown with the service each one relates to. */
export function PartnersContext() {
  return (
    <section aria-labelledby="partners-title" className="pb-24 md:pb-36">
      <div className="container-x grid gap-4 md:gap-6 lg:grid-cols-12">
        <Reveal className="card flex flex-col bg-gray-2 lg:col-span-5 lg:p-8">
          <p className="eyebrow text-gray-60">Technology partners</p>
          <h2 id="partners-title" className="type-h2 mt-4">
            Already running one of these platforms?
          </h2>
          <p className="mt-6 text-[1.0625rem] leading-relaxed text-gray-60">
            Basalt is a partner of CrowdStrike, Palo Alto Networks, Cloudflare and Zscaler. A consultant can review what
            you have deployed, whether it covers what matters to the business, and who acts when it raises an alert.
          </p>
          <p className="mt-4 text-[1.0625rem] leading-relaxed text-gray-60">
            Advisory work is quoted separately from product licences, so the advice stays independent of what you buy.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 lg:mt-auto lg:pt-10">
            <ButtonLink href={routes.contact} variant="primary-sm">
              Speak to a consultant
            </ButtonLink>
            <ButtonLink href={routes.partners} variant="outline">
              About our partners
            </ButtonLink>
          </div>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:col-span-7">
          {partners.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.06}>
              <Link
                href={`${routes.partners}#${p.id}`}
                className="card flex h-full min-h-[13.5rem] flex-col border border-gray-20 bg-white transition-colors hover:border-gray-40"
              >
                <div className="flex h-9 items-center">
                  <img src={p.logo} alt={p.name} style={{ height: `${p.logoHeight * 0.85}rem` }} className="w-auto" />
                </div>
                <p className="mt-auto pt-8 text-[1.1875rem] leading-tight tracking-[-0.02em]">{p.focus}</p>
                <p className="mt-2 text-sm leading-snug text-gray-60">{p.summary}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
