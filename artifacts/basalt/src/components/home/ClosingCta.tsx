import { routes } from '@/content/site';
import { ButtonLink } from '@/components/site/primitives';
import { ScrollFillText } from '@/components/site/ScrollFillText';

export function ClosingCta({
  text = 'Speak to the people who will do the work.',
  cta = 'Speak to a consultant',
  href = routes.contact,
}: {
  text?: string;
  cta?: string;
  href?: string;
}) {
  return (
    <section aria-label="Get in touch" className="bg-gray-5 pb-28 pt-24 text-center md:pb-40 md:pt-36">
      <div className="container-x">
        <ScrollFillText as="h2" className="type-display mx-auto max-w-[60rem]" text={text} />
        <ButtonLink href={href} className="mt-12">
          {cta}
        </ButtonLink>
      </div>
    </section>
  );
}
