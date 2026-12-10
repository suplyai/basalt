import { useState } from 'react';
import { ExternalLink, Phone } from 'lucide-react';
import { CausewayArt } from '@/components/causeway/CausewayArt';
import { EnquiryForm, Field, TextArea, TextInput, type FieldErrors } from '@/components/site/forms';
import { contact } from '@/content/site';
import { usePageMeta } from '@/lib/meta';

const firstSteps = [
  'Do not switch off affected machines. Disconnect them from the network instead, so evidence is kept.',
  'Do not contact or pay the attacker.',
  'Use a phone or account you trust. Assume email on affected systems may be read.',
  'Write down what you have seen, when, and every decision you make from now on.',
  'Pause any payment or bank-detail change you cannot verify by phone on a known number.',
];

const reportLinks = [
  { label: 'Report a cyber incident to the NCSC', href: 'https://report.ncsc.gov.uk/' },
  { label: 'Report cyber crime to Action Fraud', href: 'https://www.actionfraud.police.uk/' },
  { label: 'Report a personal data breach to the ICO', href: 'https://ico.org.uk/for-organisations/report-a-breach/' },
];

export default function UnderAttack() {
  usePageMeta({
    title: 'Under attack? Get help now | Basalt Cyber Security',
    description: `Call ${contact.responsePhoneDisplay} to speak to a Basalt practitioner. Open ${contact.responseHours}.`,
  });

  const [name, setName] = useState('');
  const [org, setOrg] = useState('');
  const [callback, setCallback] = useState('');
  const [when, setWhen] = useState('');
  const [what, setWhat] = useState('');

  const validate = (): FieldErrors => ({
    'ua-name': name.trim() ? undefined : 'Enter your name.',
    'ua-callback': callback.trim() ? undefined : 'Give us a safe way to call you back.',
  });

  return (
    <>
      {/* The response line comes first, before anything else on the page. */}
      <section className="pt-6 md:pt-10">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-[2rem] bg-ink text-white">
            <CausewayArt variant="shore" palette="dark" seed={31} highlights={1} className="absolute inset-0 opacity-70" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/30" />
            <div className="relative px-6 py-12 md:px-12 md:py-20">
              <p className="eyebrow flex items-center gap-2 text-white/70">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-error opacity-70 motion-reduce:hidden" />
                  <span className="relative h-2 w-2 rounded-full bg-error" />
                </span>
                Incident response &middot; Open 24/7
              </p>
              <h1 className="type-display mt-6 max-w-[44rem]">Under attack? Call us now.</h1>
              <a
                href={contact.responsePhoneHref}
                className="mt-10 inline-flex items-center gap-4 rounded-full bg-signal px-7 py-4 text-[1.75rem] leading-none tracking-[-0.03em] text-ink transition-transform hover:scale-[1.02] md:text-[2.5rem]"
              >
                <Phone className="h-7 w-7" strokeWidth={1.8} />
                {contact.responsePhoneDisplay}
              </a>
              <p className="mt-4 text-[0.9375rem] text-white/70">Freephone from UK landlines and mobiles.</p>
              <dl className="mt-10 grid max-w-[48rem] gap-6 text-[0.9375rem] md:grid-cols-2">
                <div>
                  <dt className="text-white/60">Coverage</dt>
                  <dd className="mt-1">{contact.responseHours}</dd>
                </div>
                <div>
                  <dt className="text-white/60">Retained clients</dt>
                  <dd className="mt-1">Use the activation route agreed in your contract.</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-6">
            <h2 className="type-h2">Can&rsquo;t talk safely right now?</h2>
            <p className="mt-4 max-w-[34rem] text-[1.0625rem] leading-relaxed text-gray-60">
              Leave a safe way to reach you and a practitioner will call back. Use a number that does not depend on the
              affected systems. This is not a sales form: we only ask what we need to call you.
            </p>
            <EnquiryForm
              kind="incident-callback"
              className="mt-8"
              validate={validate}
              getData={() => ({ name, org, callback, when, what })}
              submitLabel="Request a callback"
              sentTitle="Callback requested"
              sentBody={
                <p>
                  A practitioner will call you back on the method you gave. If the situation gets worse, call{' '}
                  <a href={contact.responsePhoneHref} className="link-underline">
                    {contact.responsePhoneDisplay}
                  </a>
                  .
                </p>
              }
            >
              {(errors) => (
                <>
                  <div className="grid gap-6 sm:grid-cols-2">
                    <Field label="Your name" htmlFor="ua-name" error={errors['ua-name']}>
                      <TextInput id="ua-name" autoComplete="name" value={name} onChange={setName} error={errors['ua-name']} />
                    </Field>
                    <Field label="Organisation" htmlFor="ua-org" optional>
                      <TextInput id="ua-org" autoComplete="organization" value={org} onChange={setOrg} />
                    </Field>
                  </div>
                  <Field
                    label="Safe callback number or method"
                    htmlFor="ua-callback"
                    error={errors['ua-callback']}
                    hint="A mobile not connected to your work systems is usually safest."
                  >
                    <TextInput id="ua-callback" type="tel" autoComplete="tel" value={callback} onChange={setCallback} error={errors['ua-callback']} />
                  </Field>
                  <Field label="Best time to call" htmlFor="ua-when" optional>
                    <TextInput id="ua-when" value={when} onChange={setWhen} placeholder="As soon as possible" />
                  </Field>
                  <Field label="What is happening, in a sentence" htmlFor="ua-what" optional hint="Do not include passwords or other secrets.">
                    <TextArea id="ua-what" rows={3} value={what} onChange={setWhat} />
                  </Field>
                </>
              )}
            </EnquiryForm>
          </div>

          <div className="space-y-6 lg:col-span-5 lg:col-start-8">
            <div className="card bg-gray-5 lg:p-8">
              <h2 className="type-h4">While you wait</h2>
              <ol className="mt-5 space-y-4">
                {firstSteps.map((s, i) => (
                  <li key={s} className="flex gap-4 text-[0.9375rem] leading-relaxed">
                    <span className="font-mono text-xs leading-7 text-gray-50">0{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </div>
            <div className="card border border-gray-20 lg:p-8">
              <h2 className="type-h4">Report it</h2>
              <p className="mt-2 text-sm text-gray-60">
                We can help you decide what to report and when. A personal data breach may need reporting to the ICO
                within 72 hours.
              </p>
              <ul className="mt-5 divide-y divide-gray-10">
                {reportLinks.map((l) => (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-4 py-3 text-[0.9375rem] transition-colors hover:text-gray-50"
                    >
                      {l.label}
                      <ExternalLink className="h-4 w-4 shrink-0" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
