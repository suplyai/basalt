import { useEffect, useRef, useState } from 'react';
import { routes } from '@/content/site';
import { ButtonLink } from '@/components/site/primitives';
import { SampleReport } from '@/components/site/SampleReport';
import { cn } from '@/lib/utils';

const features = [
  {
    title: 'Find where you are exposed',
    body: 'Penetration testing for applications, APIs, cloud environments and AI-enabled workflows. We agree the scope and the testing window with your authorised contact, then test the way attackers work now.',
    cta: { label: 'Book a penetration test', href: routes.penTest },
  },
  {
    title: 'Fix what matters first',
    body: 'You get a short list of fixes, not a 200-page export. Each finding has a named owner, and we show you the delay that mattered most between notice and fix.',
    cta: { label: 'See our services', href: routes.services },
  },
  {
    title: 'Prove the fix held',
    body: 'An independent retest records which fixes passed. A 90-day follow-up checks what changed, so the board sees evidence rather than reassurance.',
    cta: { label: 'Read a field note', href: routes.fieldNote },
  },
];

/** Alternating feature copy with a sticky sample report, as in the reference layout. */
export function HowItWorks() {
  const [stage, setStage] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const idx = refs.current.indexOf(e.target as HTMLDivElement);
            if (idx >= 0) setStage(idx);
          }
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section aria-labelledby="how-title" className="py-24 md:py-36">
      <div className="container-x">
        <h2 id="how-title" className="sr-only">
          How an engagement works
        </h2>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-5">
            {features.map((f, i) => (
              <div
                key={f.title}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                className={cn(
                  'py-10 transition-opacity duration-500 first:pt-0 lg:flex lg:min-h-[68vh] lg:flex-col lg:justify-center lg:py-0',
                  stage === i ? 'lg:opacity-100' : 'lg:opacity-35',
                )}
              >
                <p className="font-mono text-xs text-gray-50">0{i + 1}</p>
                <h3 className="type-h3 mt-3">{f.title}</h3>
                <p className="mt-4 max-w-[28rem] text-[1.0625rem] leading-relaxed text-gray-60">{f.body}</p>
                <ButtonLink href={f.cta.href} variant="outline" className="mt-6 self-start">
                  {f.cta.label}
                </ButtonLink>
              </div>
            ))}
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <div className="lg:sticky lg:top-[calc(50vh-17rem)]">
              <div className="mx-auto max-w-[31rem]">
                <SampleReport stage={stage} onStage={setStage} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
