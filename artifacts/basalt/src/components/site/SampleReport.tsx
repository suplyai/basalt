import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LogoMark } from './Logo';

export const reportStages = ['Found', 'Fixed', 'Retested'] as const;

const steps = [
  { label: 'Exposure confirmed by practitioner', date: '03 Nov', stage: 0 },
  { label: 'Service owner approved the change', date: '05 Nov', stage: 1 },
  { label: 'Fix deployed', date: '07 Nov', stage: 1 },
  { label: 'Independent retest passed', date: '12 Nov', stage: 2 },
];

const status = [
  { label: 'Open', cls: 'bg-error-light text-[#b23a3a]' },
  { label: 'Fix deployed, awaiting retest', cls: 'bg-warning-light text-[#a3541b]' },
  { label: 'Retest passed', cls: 'bg-success-light text-[#05774a]' },
];

/**
 * A sample finding traced from notice to verified fix. Clearly labelled as
 * illustrative: it is not a client record.
 */
export function SampleReport({
  stage,
  onStage,
  className,
}: {
  stage: number;
  onStage?: (s: number) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-[2rem] border border-gray-20 bg-white shadow-[0_40px_80px_-48px_rgba(7,7,7,0.45)]',
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-gray-10 px-6 py-4">
        <span className="flex items-center gap-2 text-sm">
          <LogoMark className="h-3.5 w-4" />
          Engagement report
        </span>
        <span className="rounded-full bg-gray-10 px-2.5 py-1 font-mono text-[0.625rem] uppercase tracking-[0.08em] text-gray-60">
          Sample
        </span>
      </div>

      <div className="px-6 pb-6 pt-5">
        {/* Stage switch, styled like the reference site's segmented pill */}
        <div role="tablist" aria-label="Report stage" className="mb-6 inline-flex rounded-full border border-gray-20 p-1">
          {reportStages.map((s, i) => (
            <button
              key={s}
              role="tab"
              type="button"
              aria-selected={stage === i}
              onClick={() => onStage?.(i)}
              className={cn(
                'rounded-full px-3 py-1 text-[0.8125rem] font-medium transition-colors',
                stage === i ? 'bg-moss-20 text-ink' : 'text-gray-60 hover:text-ink',
              )}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-gray-50">BAS-07</span>
          <span className="rounded-full bg-warning-light px-2 py-0.5 text-xs text-[#a3541b]">High</span>
        </div>
        <p className="type-h4 mt-2">Admin login exposed on the customer portal</p>

        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-gray-10 py-4 text-[0.8125rem]">
          <div>
            <dt className="text-gray-50">Service</dt>
            <dd>Customer portal (public)</dd>
          </div>
          <div>
            <dt className="text-gray-50">Fix owner</dt>
            <dd>Head of Platform</dd>
          </div>
          <div>
            <dt className="text-gray-50">Evidence and retest</dt>
            <dd>Technical practitioner</dd>
          </div>
          <div>
            <dt className="text-gray-50">Advice signed by</dt>
            <dd>Engagement lead</dd>
          </div>
        </dl>

        <ol className="mt-5 space-y-3.5">
          {steps.map((s, i) => {
            const done = stage >= s.stage;
            return (
              <li key={s.label} className="flex items-start gap-3">
                <span
                  className={cn(
                    'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-500',
                    done ? 'border-ink bg-ink text-signal' : 'border-gray-30 bg-white text-transparent',
                  )}
                  style={{ transitionDelay: done ? `${i * 80}ms` : '0ms' }}
                >
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                <span className={cn('flex-1 text-sm transition-colors duration-500', done ? 'text-ink' : 'text-gray-40')}>
                  {s.label}
                </span>
                <span className={cn('font-mono text-xs transition-colors duration-500', done ? 'text-gray-60' : 'text-gray-30')}>
                  {s.date}
                </span>
              </li>
            );
          })}
        </ol>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gray-5 p-4">
          <span className="text-[0.8125rem] text-gray-60">Status</span>
          <AnimatePresence mode="wait">
            <motion.span
              key={stage}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className={cn('rounded-full px-3 py-1 text-[0.8125rem] font-medium', status[stage]!.cls)}
            >
              {status[stage]!.label}
            </motion.span>
          </AnimatePresence>
          <p className="w-full text-[0.8125rem] text-gray-60">
            {stage === 0 && 'A named owner has been agreed for putting it right.'}
            {stage === 1 && 'Delay that mattered most: two days waiting for approval.'}
            {stage === 2 && 'Follow-up booked to check what changed in 90 days.'}
          </p>
        </div>

        <p className="mt-4 text-[0.6875rem] text-gray-50">Illustrative sample. Not a client record.</p>
      </div>
    </div>
  );
}
