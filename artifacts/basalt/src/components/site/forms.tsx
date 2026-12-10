import { useId, useState, type FormEvent, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { motion } from 'framer-motion';
import { Check, Loader2 } from 'lucide-react';
import { contact } from '@/content/site';
import { sendEnquiry, type EnquiryKind } from '@/lib/enquiries';
import { cn } from '@/lib/utils';
import { Arrow } from './primitives';

export type FieldErrors = Record<string, string | undefined>;

export function Field({
  label,
  error,
  hint,
  optional,
  children,
  className,
  htmlFor,
}: {
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  children: ReactNode;
  className?: string;
  htmlFor: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="field-label">
        {label}
        {optional && <span className="text-gray-50"> (optional)</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-[0.8125rem] text-gray-50">{hint}</p>}
      {error && (
        <p id={`${htmlFor}-error`} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextInput({
  id,
  value,
  onChange,
  error,
  ...rest
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'id'>) {
  return (
    <input
      id={id}
      name={id}
      className="field-input"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
      {...rest}
    />
  );
}

export function TextArea({
  id,
  value,
  onChange,
  error,
  rows = 4,
  ...rest
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  rows?: number;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange' | 'id' | 'rows'>) {
  return (
    <textarea
      id={id}
      name={id}
      rows={rows}
      className="field-input resize-y"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
      {...rest}
    />
  );
}

export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  multiple = false,
  error,
}: {
  label: string;
  options: readonly T[];
  value: T[];
  onChange: (v: T[]) => void;
  multiple?: boolean;
  error?: string;
}) {
  const id = useId();
  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="field-label">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const active = value.includes(o);
          return (
            <button
              key={o}
              type="button"
              className="chip"
              data-active={active}
              aria-pressed={active}
              onClick={() =>
                onChange(multiple ? (active ? value.filter((v) => v !== o) : [...value, o]) : active ? [] : [o])
              }
            >
              {active && <Check className="h-3.5 w-3.5 text-signal" strokeWidth={3} />}
              {o}
            </button>
          );
        })}
      </div>
      {error && (
        <p id={`${id}-error`} className="field-error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}

type Status = 'idle' | 'sending' | 'sent' | 'error';

/**
 * Wraps a form: validates, sends, and swaps in a confirmation or a fallback
 * with direct contact details if sending fails.
 */
export function EnquiryForm({
  kind,
  validate,
  getData,
  submitLabel,
  sentTitle,
  sentBody,
  children,
  className,
}: {
  kind: EnquiryKind;
  validate: () => FieldErrors;
  getData: () => Record<string, unknown>;
  submitLabel: string;
  sentTitle: string;
  sentBody: ReactNode;
  children: (errors: FieldErrors) => ReactNode;
  className?: string;
}) {
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<FieldErrors>({});

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    const firstError = Object.keys(errs).find((k) => errs[k]);
    if (firstError) {
      document.getElementById(firstError)?.focus();
      return;
    }
    setStatus('sending');
    try {
      await sendEnquiry(kind, getData());
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn('card bg-moss-10 lg:p-10', className)}
        role="status"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-signal">
          <Check className="h-5 w-5" strokeWidth={2.5} />
        </span>
        <h2 className="type-h3 mt-6">{sentTitle}</h2>
        <div className="mt-4 text-[1.0625rem] leading-relaxed text-gray-60">{sentBody}</div>
      </motion.div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className={cn('card border border-gray-20 bg-white lg:p-10', className)}>
      <div className="space-y-6">{children(errors)}</div>
      {status === 'error' && (
        <div role="alert" className="mt-6 rounded-2xl bg-error-light p-4 text-sm">
          We could not send this just now. Please call{' '}
          <a className="link-underline" href={contact.responsePhoneHref}>
            {contact.responsePhoneDisplay}
          </a>{' '}
          or email{' '}
          <a className="link-underline" href={`mailto:${contact.enquiriesEmail}`}>
            {contact.enquiriesEmail}
          </a>
          .
        </div>
      )}
      <button type="submit" className="btn btn-primary mt-8 w-full sm:w-auto" disabled={status === 'sending'}>
        {status === 'sending' ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Sending
          </>
        ) : (
          <>
            {submitLabel} <Arrow />
          </>
        )}
      </button>
    </form>
  );
}
