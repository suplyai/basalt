import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Loader2, Pencil, X } from 'lucide-react';
import {
  useCompanyLookup,
  type CompanyLookupResult,
  type DigitalService,
  type FirstLookItem,
  type FocusSuggestion,
  type Obligation,
  type TechSeen,
} from '@workspace/api-client-react';
import { CausewayArt } from '@/components/causeway/CausewayArt';
import { ChipGroup, Field, TextArea, TextInput } from '@/components/site/forms';
import { Arrow } from '@/components/site/primitives';
import { cn } from '@/lib/utils';

export const ORG_SIZES = [
  'Small business',
  'Growing organisation',
  'Enterprise',
  'Government or public sector',
] as const;
export type OrgSize = (typeof ORG_SIZES)[number];

const SIZE_FROM_BAND: Record<string, OrgSize | undefined> = {
  small: 'Small business',
  growing: 'Growing organisation',
  enterprise: 'Enterprise',
  'public-sector': 'Government or public sector',
};

export const SERVICE_KIND_LABEL: Record<DigitalService['kind'], string> = {
  website: 'Website',
  'customer-portal': 'Customer login',
  'online-payments': 'Online payments',
  booking: 'Booking',
  'mobile-app': 'Mobile app',
  api: 'API',
  'staff-access': 'Staff access',
  'ai-assistant': 'AI assistant',
  other: 'Other',
};

/** What the visitor confirmed. Sent with their enquiry and used to fill in the form. */
export type ConfirmedProfile = {
  website: string;
  domain: string;
  name: string;
  summary: string;
  sector: string;
  customers: string;
  size: OrgSize | '';
  locations: string;
  services: DigitalService[];
  dataHandled: string[];
  obligations: Obligation[];
  aiUse: string;
  toolsMentioned: string[];
  suggestedFocus: FocusSuggestion[];
  firstLook: FirstLookItem[];
  techSeen: TechSeen[];
  /** Fields the visitor changed from what we found. */
  edited: string[];
};

type Draft = {
  name: string;
  summary: string;
  sector: string;
  customers: string;
  size: OrgSize[];
  locations: string;
  keep: boolean[];
};

function draftFrom(result: CompanyLookupResult): Draft {
  const p = result.profile;
  const size = p ? SIZE_FROM_BAND[p.sizeBand] : undefined;
  return {
    name: p?.name ?? '',
    summary: p?.summary ?? '',
    sector: p?.sector ?? '',
    customers: p?.customers ?? '',
    size: size ? [size] : [],
    locations: p?.locations.join(', ') ?? '',
    keep: p?.digitalServices.map(() => true) ?? [],
  };
}

function confirmFrom(result: CompanyLookupResult, draft: Draft): ConfirmedProfile {
  const original = draftFrom(result);
  const p = result.profile;
  const edited = (['name', 'summary', 'sector', 'customers', 'locations'] as const).filter(
    (k) => draft[k].trim() !== original[k].trim(),
  ) as string[];
  if (draft.size.join() !== original.size.join()) edited.push('size');
  if (draft.keep.some((k) => !k)) edited.push('services');
  return {
    website: result.website,
    domain: result.domain,
    name: draft.name.trim(),
    summary: draft.summary.trim(),
    sector: draft.sector.trim(),
    customers: draft.customers.trim(),
    size: draft.size[0] ?? '',
    locations: draft.locations.trim(),
    services: p?.digitalServices.filter((_, i) => draft.keep[i]) ?? [],
    dataHandled: p?.dataHandled ?? [],
    obligations: p?.obligations ?? [],
    aiUse: p?.aiUse ?? '',
    toolsMentioned: p?.toolsMentioned ?? [],
    suggestedFocus: p?.suggestedFocus ?? [],
    firstLook: result.firstLook,
    techSeen: result.techSeen,
    edited,
  };
}

function errorMessage(err: unknown): string {
  const data = (err as { data?: { error?: unknown } } | null)?.data;
  if (data && typeof data.error === 'string') return data.error;
  return 'We could not look that up just now. The form below still works.';
}

const STEPS = ['Reading your website', 'Checking public DNS and email records', 'Writing your profile'];

function LoadingSteps({ host }: { host: string }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timers = [setTimeout(() => setStep(1), 1100), setTimeout(() => setStep(2), 2000)];
    return () => timers.forEach(clearTimeout);
  }, []);
  return (
    <div role="status" aria-live="polite">
      <p className="text-sm text-white/60">{host}</p>
      <ol className="mt-5 space-y-3">
        {STEPS.map((label, i) => (
          <li
            key={label}
            className={cn('flex items-center gap-3 text-[1.0625rem] transition-opacity', i > step && 'opacity-35')}
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center">
              {i < step ? (
                <Check className="h-5 w-5 text-signal" strokeWidth={2.4} />
              ) : i === step ? (
                <Loader2 className="h-5 w-5 animate-spin text-signal motion-reduce:animate-none" />
              ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-white/50" />
              )}
            </span>
            {label}
          </li>
        ))}
      </ol>
      <div className="mt-8 h-1 overflow-hidden rounded-full bg-white/10">
        <div className="h-full w-1/3 animate-[lookup-progress_1.4s_ease-in-out_infinite] rounded-full bg-signal motion-reduce:animate-none" />
      </div>
    </div>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="border-t border-gray-10 pt-6">
      <h3 className="type-h4">{title}</h3>
      {hint && <p className="mt-1 text-sm text-gray-60">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

const STATUS_STYLE: Record<FirstLookItem['status'], { dot: string; label: string }> = {
  good: { dot: 'bg-signal', label: 'In place' },
  attention: { dot: 'bg-[#F5A524]', label: 'Worth a look' },
  info: { dot: 'bg-gray-30', label: 'For information' },
};

function FirstLook({ items, tech }: { items: FirstLookItem[]; tech: TechSeen[] }) {
  if (!items.length && !tech.length) return null;
  return (
    <Section
      title="First look from public records"
      hint="What anyone can see from your public DNS records and how your website responds. A first look, not an assessment."
    >
      {items.length > 0 && (
        <ul className="divide-y divide-gray-10 rounded-2xl bg-gray-2 px-5">
          {items.map((item) => (
            <li key={item.id} className="flex gap-3 py-4">
              <span
                className={cn('mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full', STATUS_STYLE[item.status].dot)}
                aria-hidden
              />
              <div>
                <p className="text-[0.9375rem] font-medium">
                  {item.label}
                  <span className="sr-only"> ({STATUS_STYLE[item.status].label})</span>
                </p>
                <p className="mt-0.5 text-sm text-gray-60">{item.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      {tech.length > 0 && (
        <div className="mt-4">
          <p className="text-sm text-gray-60">Services we can see you use</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {tech.map((t) => (
              <li
                key={t.name}
                className="flex items-center gap-2 rounded-full border border-gray-20 px-3 py-1.5 text-sm"
              >
                <span className="font-medium">{t.name}</span>
                <span className="text-gray-50">{t.role}</span>
                {t.partner && (
                  <span className="rounded-full bg-moss-10 px-2 py-0.5 text-xs text-moss-80">Basalt partner</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}

function Review({
  result,
  draft,
  setDraft,
  onConfirm,
  onRestart,
}: {
  result: CompanyLookupResult;
  draft: Draft;
  setDraft: (d: Draft) => void;
  onConfirm: () => void;
  onRestart: () => void;
}) {
  const p = result.profile;
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);
  const set =
    <K extends keyof Draft>(key: K) =>
    (value: Draft[K]) =>
      setDraft({ ...draft, [key]: value });
  const seconds = (result.elapsedMs / 1000).toFixed(1);
  const host = new URL(result.website).hostname;
  const sizeHint = p && p.sizeBand !== 'unknown' ? `Our estimate. ${p.sizeReason}` : p?.sizeReason;

  return (
    <div className="card border border-gray-20 bg-white lg:p-10">
      <p className="eyebrow text-gray-60">
        What we found · {host} · {result.pagesRead.length} {result.pagesRead.length === 1 ? 'page' : 'pages'} read in{' '}
        {seconds}s
      </p>
      <h2 ref={headingRef} tabIndex={-1} className="type-h3 mt-3 outline-none">
        {p ? 'Is this you? Check what we found' : 'We could only see part of the picture'}
      </h2>
      <p className="mt-2 text-[1.0625rem] leading-relaxed text-gray-60">
        {p
          ? 'Correct anything that is wrong or missing. Confirming fills in the form below; nothing is sent until you press send.'
          : result.message}
      </p>
      {p?.confidence === 'low' && (
        <p className="mt-4 rounded-2xl bg-[#FFF4E0] px-4 py-3 text-sm">
          Your website did not say much about the company, so please fill in the gaps.
        </p>
      )}

      <div className="mt-8 space-y-8">
        {p && (
          <Section title="Your company">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Company name" htmlFor="lk-name">
                <TextInput id="lk-name" value={draft.name} onChange={set('name')} />
              </Field>
              <Field label="Sector" htmlFor="lk-sector">
                <TextInput id="lk-sector" value={draft.sector} onChange={set('sector')} />
              </Field>
              <Field label="What you do" htmlFor="lk-summary" className="sm:col-span-2">
                <TextArea id="lk-summary" rows={3} value={draft.summary} onChange={set('summary')} />
              </Field>
              <Field label="Who you serve" htmlFor="lk-customers">
                <TextInput id="lk-customers" value={draft.customers} onChange={set('customers')} />
              </Field>
              <Field label="Where you operate" htmlFor="lk-locations">
                <TextInput id="lk-locations" value={draft.locations} onChange={set('locations')} />
              </Field>
              <div className="sm:col-span-2">
                <ChipGroup label="Size" options={ORG_SIZES} value={draft.size} onChange={set('size')} />
                {sizeHint && <p className="mt-2 text-[0.8125rem] text-gray-50">{sizeHint}</p>}
              </div>
            </div>
          </Section>
        )}

        {p && p.digitalServices.length > 0 && (
          <Section
            title="What you run online"
            hint="Services an attacker could reach. Untick anything that is not yours."
          >
            <ul className="space-y-2">
              {p.digitalServices.map((s, i) => (
                <li key={`${s.name}-${i}`}>
                  <label
                    className={cn(
                      'flex cursor-pointer gap-3 rounded-2xl border px-4 py-3.5 transition-colors',
                      draft.keep[i] ? 'border-gray-20' : 'border-dashed border-gray-20 opacity-50',
                    )}
                  >
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 shrink-0 accent-ink"
                      checked={draft.keep[i] ?? true}
                      onChange={(e) => set('keep')(draft.keep.map((k, j) => (j === i ? e.target.checked : k)))}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-medium">{s.name}</span>
                        <span className="tag">{SERVICE_KIND_LABEL[s.kind]}</span>
                      </span>
                      {s.address && (
                        <span className="mt-0.5 block truncate font-mono text-[0.8125rem] text-gray-60">
                          {s.address}
                        </span>
                      )}
                      {s.why && <span className="mt-1 block text-sm text-gray-50">{s.why}</span>}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {p && (p.dataHandled.length > 0 || p.obligations.length > 0 || p.aiUse) && (
          <Section title="What it means for security">
            <div className="grid gap-6 md:grid-cols-2">
              {p.dataHandled.length > 0 && (
                <div>
                  <p className="text-sm text-gray-60">Sensitive information you are likely to hold</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {p.dataHandled.map((d) => (
                      <li key={d} className="rounded-full bg-gray-5 px-3 py-1.5 text-sm">
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {p.obligations.length > 0 && (
                <div>
                  <p className="text-sm text-gray-60">Rules that probably apply</p>
                  <ul className="mt-2 space-y-2">
                    {p.obligations.map((o) => (
                      <li key={o.name} className="text-sm">
                        <span className="font-medium">{o.name}</span>
                        <span className="text-gray-60"> · {o.reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {p.aiUse && (
                <div className="md:col-span-2">
                  <p className="text-sm text-gray-60">AI</p>
                  <p className="mt-1 text-[0.9375rem]">{p.aiUse}</p>
                </div>
              )}
            </div>
          </Section>
        )}

        <FirstLook items={result.firstLook} tech={result.techSeen} />

        {p && p.suggestedFocus.length > 0 && (
          <Section title="Where we would start">
            <ol className="space-y-3">
              {p.suggestedFocus.map((f, i) => (
                <li key={f.topic} className="flex gap-3">
                  <span className="font-mono text-xs leading-6 text-gray-50">{String(i + 1).padStart(2, '0')}</span>
                  <p className="text-[0.9375rem]">
                    <span className="font-medium">{f.topic}.</span> <span className="text-gray-60">{f.reason}</span>
                  </p>
                </li>
              ))}
            </ol>
          </Section>
        )}
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-gray-10 pt-6">
        <button type="button" className="btn btn-primary" onClick={onConfirm}>
          {p ? 'Confirm and continue' : 'Continue to the form'}
          <Arrow />
        </button>
        <button type="button" className="link-underline text-sm text-gray-60" onClick={onRestart}>
          Try a different website
        </button>
      </div>
    </div>
  );
}

/**
 * "Start with your website": reads the visitor's public website, shows what we
 * understood for them to check, and hands the confirmed profile to the form.
 */
export function CompanyLookup({
  onConfirm,
  onClear,
  className,
}: {
  onConfirm: (profile: ConfirmedProfile) => void;
  onClear?: () => void;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [website, setWebsite] = useState('');
  const [phase, setPhase] = useState<'idle' | 'loading' | 'review' | 'confirmed'>('idle');
  const [result, setResult] = useState<CompanyLookupResult | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedProfile | null>(null);
  const [error, setError] = useState('');
  const lookup = useCompanyLookup();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!website.trim()) {
      setError('Enter your company website, for example yourcompany.co.uk.');
      return;
    }
    setError('');
    setPhase('loading');
    try {
      const res = await lookup.mutateAsync({
        data: { website: website.trim() },
      });
      setResult(res);
      setDraft(draftFrom(res));
      setPhase('review');
    } catch (err) {
      setError(errorMessage(err));
      setPhase('idle');
    }
  };

  const confirm = () => {
    if (!result || !draft) return;
    const profile = confirmFrom(result, draft);
    setConfirmed(profile);
    setPhase('confirmed');
    onConfirm(profile);
  };

  const restart = () => {
    setPhase('idle');
    setResult(null);
    setDraft(null);
    setConfirmed(null);
    onClear?.();
  };

  const fade = reduce
    ? {}
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
        transition: { duration: 0.35 },
      };

  return (
    <div className={className}>
      <AnimatePresence mode="wait" initial={false}>
        {(phase === 'idle' || phase === 'loading') && (
          <motion.div
            key="start"
            {...fade}
            className="relative overflow-hidden rounded-[1.5rem] bg-ink p-6 text-white md:p-10"
          >
            <CausewayArt
              variant="pavement"
              palette="dark"
              seed={23}
              highlights={phase === 'loading' ? 3 : 1}
              className="pointer-events-none absolute inset-y-0 right-0 hidden w-[42%] opacity-60 md:block"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-ink via-ink/90 to-ink/10 md:block"
            />
            <div className="relative max-w-[34rem]">
              <p className="eyebrow text-signal">Start with your website</p>
              {phase === 'loading' ? (
                <>
                  <h2 className="type-h3 mt-3">Reading what you publish</h2>
                  <div className="mt-6">
                    <LoadingSteps
                      host={website
                        .trim()
                        .replace(/^https?:\/\//i, '')
                        .replace(/\/.*$/, '')}
                    />
                  </div>
                </>
              ) : (
                <>
                  <h2 className="type-h3 mt-3">Let us do the paperwork</h2>
                  <p className="mt-3 text-[1.0625rem] leading-relaxed text-white/75">
                    Give us your company website. In a few seconds we will show you what we understand about your
                    organisation, so you only have to check it.
                  </p>
                  <form onSubmit={submit} noValidate className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <label htmlFor="lk-website" className="sr-only">
                      Company website
                    </label>
                    <input
                      id="lk-website"
                      type="text"
                      inputMode="url"
                      autoComplete="url"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder="yourcompany.co.uk"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      aria-invalid={error ? true : undefined}
                      aria-describedby={error ? 'lk-website-error' : 'lk-website-note'}
                      className="h-14 w-full min-w-0 rounded-full sm:flex-1 border border-white/20 bg-white/10 px-6 text-[1.0625rem] text-white placeholder:text-white/40 focus:border-signal focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="btn h-14 bg-signal px-6 text-[1.0625rem] text-ink hover:bg-[#6bf396]"
                    >
                      Read my website
                      <Arrow />
                    </button>
                  </form>
                  {error ? (
                    <p id="lk-website-error" role="alert" className="mt-3 text-sm text-[#FF9C9C]">
                      {error}
                    </p>
                  ) : (
                    <p id="lk-website-note" className="mt-3 text-[0.8125rem] leading-relaxed text-white/50">
                      We read a few public pages and public DNS records, as any visitor could. Nothing is scanned or
                      tested. Summaries are written with OpenAI.
                    </p>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}

        {phase === 'review' && result && draft && (
          <motion.div key="review" {...fade}>
            <Review result={result} draft={draft} setDraft={setDraft} onConfirm={confirm} onRestart={restart} />
          </motion.div>
        )}

        {phase === 'confirmed' && confirmed && (
          <motion.div
            key="confirmed"
            {...fade}
            className="flex flex-col gap-4 rounded-[1.5rem] bg-moss-10 p-6 sm:flex-row sm:items-center sm:justify-between md:px-8"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-signal">
                <Check className="h-4 w-4" strokeWidth={2.6} />
              </span>
              <div>
                <p className="font-medium">{confirmed.name || confirmed.domain}</p>
                <p className="mt-0.5 text-sm text-gray-60">
                  {[confirmed.sector, confirmed.size].filter(Boolean).join(' · ') || confirmed.domain}
                  {' · '}
                  Confirmed, and sent with your enquiry.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" className="btn btn-outline" onClick={() => setPhase('review')}>
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button type="button" className="btn btn-outline" onClick={restart}>
                <X className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
