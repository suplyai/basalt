import { Radar } from 'lucide-react';
import { CausewayArt } from '@/components/causeway/CausewayArt';
import { HexGlyph, Reveal } from '@/components/site/primitives';
import { ScrollFillText } from '@/components/site/ScrollFillText';

function RoleStack() {
  const roles = ['Lead', 'Practitioner', 'Deputy'];
  return (
    <div className="flex -space-x-2.5" aria-hidden>
      {roles.map((r, i) => (
        <span
          key={r}
          className="relative flex h-11 w-11 items-center justify-center rounded-full border-2 border-white/90 text-[0.6875rem] font-medium text-ink"
          style={{ background: ['#dbe5db', '#bed0be', '#45ed7d'][i], zIndex: 3 - i }}
        >
          {r[0]}
        </span>
      ))}
    </div>
  );
}

function ExposureCurve() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%]">
      <svg viewBox="0 0 400 200" preserveAspectRatio="none" className="h-full w-full">
        <defs>
          <linearGradient id="curveFade" x1="0" x2="1">
            <stop offset="0" stopColor="#45ED7D" stopOpacity="0.15" />
            <stop offset="0.6" stopColor="#45ED7D" />
          </linearGradient>
        </defs>
        <path
          d="M0 172 C 90 174, 150 166, 205 128 S 300 46, 400 36"
          fill="none"
          stroke="url(#curveFade)"
          strokeWidth="3"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span
        className="absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-signal text-ink"
        style={{ left: '82.5%', top: '24.5%' }}
      >
        <HexGlyph filled className="h-3.5 w-3.5" />
      </span>
    </div>
  );
}

export function WhyCards() {
  return (
    <section aria-labelledby="why-title" className="pt-24 md:pt-36">
      <div className="container-x">
        <div className="grid lg:grid-cols-12">
          <ScrollFillText
            className="type-h1 lg:col-span-10 lg:col-start-2"
            text="Basalt is a Northern Irish cyber security practice. Like the columns on the Causeway, our work is made of tight, tested pieces: a named lead, a clear scope, evidence for every finding and a retest that proves the fix held."
          />
        </div>

        <Reveal className="mt-28 text-center md:mt-40">
          <h2 id="why-title" className="type-h1 mx-auto max-w-[52rem]">
            Advice you can verify, from people you can name
          </h2>
        </Reveal>

        <div className="no-scrollbar -mx-4 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 md:mx-0 md:mt-16 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
          {/* Card 1: people */}
          <Reveal className="card relative flex min-h-[27.5rem] w-[85%] shrink-0 snap-start flex-col overflow-hidden bg-ink text-white md:w-auto">
            <CausewayArt variant="organ" palette="dark" seed={11} highlights={1} className="absolute inset-0" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-ink/80 via-ink/5 to-ink/75" />
            <div className="relative">
              <h3 className="type-h4 max-w-[16rem]">Named people, signed advice</h3>
              <p className="mt-4 text-[0.9375rem] leading-snug text-white/85">
                The engagement lead signs the advice. The technical practitioner owns the evidence and the retest. For
                continuing clients, a deputy knows your service and its history.
              </p>
            </div>
            <div className="relative mt-auto flex items-center gap-4 pt-8">
              <RoleStack />
              <div>
                <p className="text-[1.75rem] leading-none tracking-[-0.03em]">3 roles</p>
                <p className="mt-1 text-sm text-white/75">named on every engagement</p>
              </div>
            </div>
          </Reveal>

          {/* Card 2: AI */}
          <Reveal
            delay={0.08}
            className="card flex min-h-[27.5rem] w-[85%] shrink-0 snap-start flex-col bg-moss-10 md:w-auto"
          >
            <h3 className="type-h4 max-w-[16rem]">Testing that keeps pace with AI</h3>
            <p className="mt-4 text-[0.9375rem] leading-snug text-gray-60">
              AI is helping attackers find weaknesses faster and impersonate people you trust. We test applications,
              APIs, cloud environments and AI-enabled workflows the way they are attacked now.
            </p>
            <div className="mt-auto flex items-center gap-4 pt-8">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-signal text-ink">
                <Radar className="h-6 w-6" strokeWidth={1.6} />
              </span>
              <div>
                <p className="text-[1.75rem] leading-none tracking-[-0.03em]">Weekly</p>
                <p className="mt-1 text-sm text-gray-60">review of threat reporting</p>
              </div>
            </div>
          </Reveal>

          {/* Card 3: retest */}
          <Reveal
            delay={0.16}
            className="card relative flex min-h-[27.5rem] w-[85%] shrink-0 snap-start flex-col overflow-hidden bg-ink text-white md:w-auto"
          >
            <h3 className="type-h4 max-w-[16rem]">A fix is not done until it holds</h3>
            <p className="mt-4 text-[0.9375rem] leading-snug text-white/85">
              Every finding is tracked from notice to verification: the delay that mattered most, a named owner for
              putting it right, and a follow-up that checks what changed.
            </p>
            <ExposureCurve />
            <div className="relative mt-auto pb-[4.5rem] pt-8">
              <p className="text-[1.75rem] leading-none tracking-[-0.03em]">Retest</p>
              <p className="mt-1 text-sm text-white/75">before any finding is closed</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
