import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Arrow, Reveal } from '@/components/site/primitives';
import { cn } from '@/lib/utils';

const standards = [
  {
    quote:
      'The person who assessed the risk should be able to defend the conclusion in a board meeting, and still answer the engineer’s question afterwards.',
    source: 'Practice standard 01 · Named ownership',
  },
  {
    quote: 'Date the source. Separate what was observed from what is forecast. Record who reviewed the interpretation.',
    source: 'Practice standard 02 · Field notes',
  },
  {
    quote: 'A finding is closed when an independent retest says the fix held, not when the ticket is.',
    source: 'Practice standard 03 · Retesting',
  },
  {
    quote: 'We use AI in our own reviews only on agreed data. A practitioner verifies material findings and signs the advice.',
    source: 'Practice standard 04 · AI in our work',
  },
];

const commitments = [
  { figure: 'Weekly', label: 'Threat reporting reviewed' },
  { figure: '90 days', label: 'Follow-up to verify fixes' },
  { figure: '1 lead', label: 'Signs every piece of advice' },
  { figure: '3 sizes', label: 'Small business to government' },
];

export function PracticeBand() {
  const [i, setI] = useState(0);
  const go = (d: number) => setI((v) => (v + d + standards.length) % standards.length);

  return (
    <section aria-labelledby="practice-title" className="mt-24 bg-gray-5 py-20 md:mt-36 md:py-28">
      <div className="container-x grid gap-16 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-6">
          <h2 id="practice-title" className="type-h2">
            How the practice earns its reputation
          </h2>
          <div className="relative mt-8 min-h-[14rem] md:min-h-[12.5rem]" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.figure
                key={i}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <blockquote className="text-[1.875rem] leading-[1.12] tracking-[-0.03em] md:text-[2.125rem]">
                  &ldquo;{standards[i]!.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 text-sm text-gray-60">{standards[i]!.source}</figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>
          <div className="mt-8 flex items-center gap-3">
            <button
              type="button"
              onClick={() => go(-1)}
              className="icon-btn h-11 w-11 border border-gray-30 text-gray-60 hover:border-ink hover:text-ink"
              aria-label="Previous standard"
            >
              <Arrow className="rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="icon-btn h-11 w-11 border border-ink text-ink hover:bg-ink hover:text-white"
              aria-label="Next standard"
            >
              <Arrow />
            </button>
            <span className="ml-3 flex gap-1.5" aria-hidden>
              {standards.map((s, k) => (
                <span
                  key={s.source}
                  className={cn('h-1.5 rounded-full transition-all duration-300', k === i ? 'w-6 bg-ink' : 'w-1.5 bg-gray-30')}
                />
              ))}
            </span>
          </div>
        </div>

        <Reveal className="lg:col-span-5 lg:col-start-8">
          <dl className="divide-y divide-gray-20 border-b border-gray-20">
            {commitments.map((c) => (
              <div key={c.label} className="flex items-baseline justify-between gap-6 py-5 first:pt-0">
                <dt className="sr-only">{c.label}</dt>
                <dd className="text-[2.75rem] leading-none tracking-[-0.03em] md:text-[3.25rem]">{c.figure}</dd>
                <dd className="text-right text-sm md:text-[0.9375rem]">{c.label}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
