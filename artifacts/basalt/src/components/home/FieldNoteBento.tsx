import { CausewayArt } from '@/components/causeway/CausewayArt';
import { ButtonLink, Reveal } from '@/components/site/primitives';
import { routes } from '@/content/site';

const intervals = [
  { label: 'Notice', days: 1 },
  { label: 'Approve', days: 4 },
  { label: 'Fix', days: 2 },
  { label: 'Verify', days: 1.5 },
];

/** "Delay that mattered most" chart, drawn as basalt columns. */
function DelayColumns() {
  const max = Math.max(...intervals.map((d) => d.days));
  return (
    <div className="mt-auto flex h-[8.5rem] items-end gap-2.5 pt-6" aria-hidden>
      {intervals.map((d) => {
        const hot = d.days === max;
        return (
          <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
            <div className="relative w-full" style={{ height: `${(d.days / max) * 5.5}rem` }}>
              <div
                className={hot ? 'absolute inset-0 rounded-b-[3px] bg-[#1c6e3d]' : 'absolute inset-0 rounded-b-[3px] bg-white/15'}
              />
              <div
                className={hot ? 'absolute -top-1.5 inset-x-0 h-[0.75rem] bg-signal' : 'absolute -top-1.5 inset-x-0 h-[0.75rem] bg-white/35'}
                style={{ clipPath: 'polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%)' }}
              />
            </div>
            <span className={hot ? 'font-mono text-[0.625rem] uppercase text-signal' : 'font-mono text-[0.625rem] uppercase text-white/50'}>
              {d.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** The black case-study panel of the reference layout, carrying a signed field note. */
export function FieldNoteBento() {
  return (
    <section aria-labelledby="note-title" className="pb-24 md:pb-36">
      <div className="container-x">
        <Reveal className="grid gap-3 rounded-[2rem] bg-ink p-3 md:grid-cols-12 md:gap-4 md:p-5">
          <article className="card flex flex-col bg-moss-90 text-white md:col-span-12 lg:col-span-6 lg:row-span-2 lg:min-h-[32rem]">
            <p className="eyebrow text-signal">Field note / 10 Dec 2026</p>
            <h2 id="note-title" className="type-h2 mt-6">
              How quickly could you fix your most exposed service?
            </h2>
            <p className="mt-6 max-w-[30rem] text-[0.9375rem] leading-relaxed text-white/80">
              In its 2026 Annual Review, the UK NCSC assesses that AI-assisted vulnerability discovery and exploit
              development could give attackers more opportunity to reach systems before owners patch them. So we
              start with one question a service owner has to answer.
            </p>
            <p className="mt-3 text-xs text-signal/90">Illustrative client briefing. Based on public NCSC reporting.</p>
            <div className="mt-auto flex flex-wrap items-end justify-between gap-6 pt-10">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-signal text-[0.6875rem] font-medium text-ink">
                  EL
                </span>
                <div className="text-sm">
                  <p>Reviewed and signed</p>
                  <p className="text-white/60">Basalt engagement lead</p>
                </div>
              </div>
              <ButtonLink href={routes.fieldNote} variant="light">
                Read the field note
              </ButtonLink>
            </div>
          </article>

          <div className="card flex min-h-[15rem] flex-col border border-white/10 bg-[#111211] text-white md:col-span-6 lg:col-span-3">
            <h3 className="text-[1.375rem] leading-tight tracking-[-0.03em]">What we would check</h3>
            <p className="mt-3 text-sm text-white/70">
              Pick one public-facing service. When did the team learn it was exposed? Who could approve the change?
              When did someone independently verify it?
            </p>
            <DelayColumns />
          </div>

          <div className="relative overflow-hidden rounded-3xl md:col-span-6 md:row-span-2 lg:col-span-3">
            <CausewayArt variant="pavement" palette="dark" seed={42} highlights={2} className="absolute inset-0" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
            <p className="absolute inset-x-5 bottom-5 font-mono text-[0.6875rem] uppercase leading-relaxed tracking-[0.06em] text-white/70">
              Source: NCSC Annual Review 2026, &ldquo;The impact of AI on cyber threat&rdquo;
            </p>
            <div className="min-h-[15rem]" />
          </div>

          <div className="card flex min-h-[15rem] flex-col bg-moss-20 text-ink md:col-span-6 lg:col-span-3">
            <h3 className="text-[1.375rem] leading-tight tracking-[-0.03em]">What the buyer receives</h3>
            <p className="mt-3 text-sm text-gray-60">
              A timeline from notice to verification, the delay that mattered most, and a named owner for putting it
              right. An agreed follow-up checks what changed.
            </p>
            <p className="mt-auto pt-6 text-[2.5rem] leading-none tracking-[-0.03em]">1 owner</p>
            <p className="mt-1 text-sm text-gray-60">for every fix, named in writing</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
