import { CausewayArt } from '@/components/causeway/CausewayArt';
import { ButtonLink } from '@/components/site/primitives';
import { usePageMeta } from '@/lib/meta';

export default function NotFound() {
  usePageMeta({ title: 'Page not found | Basalt Cyber Security' });
  return (
    <section className="py-16 md:py-24">
      <div className="container-x text-center">
        <p className="eyebrow text-gray-60">404</p>
        <h1 className="type-display mx-auto mt-5 max-w-[48rem]">This column is missing.</h1>
        <p className="text-xl-body mx-auto mt-6 max-w-[36rem] text-gray-60">
          The page you were looking for has moved or never existed.
        </p>
        <ButtonLink href="/" className="mt-8">
          Back to the homepage
        </ButtonLink>
        <CausewayArt variant="shore" palette="stone" seed={404} className="mx-auto mt-16 aspect-[21/9] max-w-[60rem] rounded-[2rem]" />
      </div>
    </section>
  );
}
