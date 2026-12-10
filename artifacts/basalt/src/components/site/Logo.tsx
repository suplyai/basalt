import { Link } from 'wouter';
import { cn } from '@/lib/utils';

const COLUMNS = [
  { cx: 5, top: 10 },
  { cx: 14, top: 4 },
  { cx: 23, top: 7.5 },
];

/** Three stepped basalt columns; the tallest carries the signal green. */
export function LogoMark({ className, signalTop = true }: { className?: string; signalTop?: boolean }) {
  return (
    <svg viewBox="0 0 28 24" aria-hidden className={cn('h-6 w-7', className)}>
      {COLUMNS.map(({ cx, top: t }, i) => (
        <g key={cx}>
          <path d={`M${cx - 4} ${t}L${cx - 2} ${t + 1.6}V23L${cx - 4} 21.4Z`} fill="currentColor" opacity="0.86" />
          <path d={`M${cx - 2} ${t + 1.6}H${cx + 2}V23H${cx - 2}Z`} fill="currentColor" />
          <path d={`M${cx + 2} ${t + 1.6}L${cx + 4} ${t}V21.4L${cx + 2} 23Z`} fill="currentColor" opacity="0.74" />
          <path
            d={`M${cx - 4} ${t}L${cx - 2} ${t - 1.6}H${cx + 2}L${cx + 4} ${t}L${cx + 2} ${t + 1.6}H${cx - 2}Z`}
            fill={signalTop && i === 1 ? '#45ED7D' : 'currentColor'}
            opacity={signalTop && i === 1 ? 1 : 0.55}
          />
        </g>
      ))}
    </svg>
  );
}

export function Logo({ className, inverse = false }: { className?: string; inverse?: boolean }) {
  return (
    <Link
      href="/"
      className={cn('group inline-flex items-center gap-2.5', inverse ? 'text-white' : 'text-ink', className)}
      aria-label="Basalt Cyber Security, home"
    >
      <LogoMark className="h-[1.6rem] w-[1.875rem] transition-transform duration-300 group-hover:-translate-y-px" />
      <span className="flex items-baseline gap-2.5">
        <span className="wordmark text-[1.4375rem]">BASALT</span>
        <span className={cn('hidden text-[0.8125rem] leading-none sm:inline', inverse ? 'text-white/60' : 'text-gray-60')}>
          Cyber Security
        </span>
      </span>
    </Link>
  );
}
