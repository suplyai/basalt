import { Link } from 'wouter';
import { partners, routes } from '@/content/site';
import { Arrow, Reveal } from '@/components/site/primitives';

/** The logo strip under the hero, as on the reference site. */
export function PartnerStrip() {
  return (
    <section aria-labelledby="partners-strip" className="pt-24 md:pt-32">
      <div className="container-x">
        <Reveal>
          <h2 id="partners-strip" className="text-center text-gray-60">
            Partners with the security platforms our clients already run
          </h2>
          <ul className="mx-auto mt-10 grid max-w-[64rem] grid-cols-2 items-center gap-x-6 gap-y-10 md:mt-12 md:flex md:justify-between">
            {partners.map((p) => (
              <li key={p.id} className="flex justify-center">
                <Link href={`${routes.partners}#${p.id}`} className="block transition-opacity hover:opacity-70">
                  <img
                    src={p.logo}
                    alt={p.name}
                    className="w-auto max-w-[11rem] md:max-w-none"
                    style={{ height: `${p.logoHeight}rem` }}
                    loading="lazy"
                    decoding="async"
                  />
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-10 text-center">
            <Link
              href={routes.partners}
              className="inline-flex items-center gap-1.5 text-sm text-gray-60 transition-colors hover:text-ink"
            >
              How we work with each partner <Arrow className="h-3.5 w-3.5" />
            </Link>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
