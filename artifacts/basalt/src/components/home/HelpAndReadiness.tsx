import { Check, Phone } from 'lucide-react';
import { CausewayArt } from '@/components/causeway/CausewayArt';
import { ButtonLink, Reveal } from '@/components/site/primitives';
import { contact, routes } from '@/content/site';

function PaymentChangeMock() {
  const checks = [
    { label: 'Payment paused', who: 'Finance lead' },
    { label: 'Instruction verified by phone, on a known number', who: 'Accounts payable' },
    { label: 'Decision recorded', who: 'Operations director' },
  ];
  return (
    <div className="relative mx-auto w-full max-w-[22rem] rounded-[1.5rem] border border-gray-20 bg-white p-5 shadow-[0_30px_60px_-40px_rgba(7,7,7,0.5)]">
      <div className="flex items-center justify-between">
        <p className="text-[0.8125rem] text-gray-50">Exercise · Supplier request</p>
        <span className="rounded-full bg-warning-light px-2 py-0.5 text-[0.6875rem] text-[#a3541b]">Suspicious</span>
      </div>
      <p className="mt-2 text-[1.0625rem] leading-snug tracking-[-0.02em]">&ldquo;Please update our bank details before Friday&rsquo;s payment.&rdquo;</p>
      <ul className="mt-4 space-y-2.5 border-t border-gray-10 pt-4">
        {checks.map((c) => (
          <li key={c.label} className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-ink text-signal">
              <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
            </span>
            <span className="text-[0.8125rem] leading-snug">
              {c.label}
              <span className="block text-gray-50">{c.who}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HelpAndReadiness() {
  return (
    <section aria-label="Incident help and readiness" className="pb-24 md:pb-36">
      <div className="container-x grid gap-4 md:gap-6 lg:grid-cols-2">
        <Reveal className="card relative flex min-h-[30rem] flex-col overflow-hidden bg-ink text-white lg:min-h-[36rem] lg:p-8">
          <CausewayArt variant="shore" palette="dark" seed={5} highlights={1} className="absolute inset-0" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-ink via-ink/70 to-ink/20" />
          <div className="relative">
            <h2 className="type-h2">Under attack? Get help</h2>
            <p className="mt-5 max-w-[26rem] text-[1.0625rem] leading-relaxed text-white/80">
              Call the response line and speak to a practitioner. We will ask for a safe way to call you back. Retained
              clients use their agreed activation route.
            </p>
          </div>
          <div className="relative mt-auto pt-10">
            <a
              href={contact.responsePhoneHref}
              className="inline-flex items-center gap-3 text-[2rem] leading-none tracking-[-0.03em] transition-colors hover:text-signal md:text-[2.5rem]"
            >
              <Phone className="h-6 w-6 text-signal" strokeWidth={1.6} />
              {contact.responsePhoneDisplay}
            </a>
            <p className="mt-2 text-sm text-white/60">{contact.responseHoursShort}</p>
            <ButtonLink href={routes.underAttack} variant="light" className="mt-6">
              Get help now
            </ButtonLink>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="card flex min-h-[30rem] flex-col bg-gray-5 lg:min-h-[36rem] lg:p-8">
          <h2 className="type-h2 max-w-[28rem]">Keep readiness close to the business</h2>
          <p className="mt-5 max-w-[30rem] text-[1.0625rem] leading-relaxed text-gray-60">
            Practise a realistic disruption with the people who would run it. Take finance and operations through a
            suspicious supplier-payment change: who can pause the payment, verify the instruction and keep the decision
            record?
          </p>
          <div className="mt-8 flex flex-1 items-end">
            <PaymentChangeMock />
          </div>
          <ButtonLink href="/services#readiness" variant="primary-sm" className="mt-8 self-start">
            Plan an exercise
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
