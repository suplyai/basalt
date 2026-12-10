import { useState } from 'react';
import { Link } from 'wouter';
import { CompanyLookup, type ConfirmedProfile } from '@/components/lookup/CompanyLookup';
import { PageHero } from '@/components/site/Layout';
import { ChipGroup, EnquiryForm, Field, TextArea, TextInput, type FieldErrors } from '@/components/site/forms';
import { routes } from '@/content/site';
import { isEmail } from '@/lib/enquiries';
import { usePageMeta } from '@/lib/meta';

const SERVICE_TYPES = ['Web application', 'API', 'Cloud environment', 'AI-enabled workflow', 'Something else'] as const;
type ServiceType = (typeof SERVICE_TYPES)[number];

const TYPE_FROM_KIND: Record<ConfirmedProfile['services'][number]['kind'], ServiceType> = {
  website: 'Web application',
  'customer-portal': 'Web application',
  'online-payments': 'Web application',
  booking: 'Web application',
  api: 'API',
  'ai-assistant': 'AI-enabled workflow',
  'mobile-app': 'Something else',
  'staff-access': 'Something else',
  other: 'Something else',
};

const KIND_PRIORITY: ConfirmedProfile['services'][number]['kind'][] = [
  'customer-portal',
  'online-payments',
  'api',
  'booking',
  'ai-assistant',
  'mobile-app',
  'staff-access',
  'other',
  'website',
];

const steps = [
  { title: 'Agree scope and window', body: 'A practitioner confirms what is in scope, what is not, and when testing can run safely.' },
  { title: 'Test', body: 'We test the service the way it would be attacked now, keeping your authorised contact informed.' },
  { title: 'Brief the owner', body: 'The service owner hears the findings first, with evidence, priorities and a named owner for each fix.' },
  { title: 'Retest and record', body: 'We retest and record which fixes passed, so you have evidence rather than reassurance.' },
];

export default function BookPenTest() {
  usePageMeta({
    title: 'Book a penetration test | Basalt Cyber Security',
    description:
      'Scope a penetration test for an application, API, cloud environment or AI-enabled workflow. A practitioner agrees the scope and window with your authorised contact.',
  });

  const [type, setType] = useState<ServiceType[]>([]);
  const [service, setService] = useState('');
  const [objective, setObjective] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [org, setOrg] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [authorised, setAuthorised] = useState(false);
  const [profile, setProfile] = useState<ConfirmedProfile | null>(null);

  /** Fill in what the visitor has not typed yet from the profile they confirmed. */
  const applyProfile = (p: ConfirmedProfile) => {
    setProfile(p);
    if (!org.trim() && p.name) setOrg(p.name);
    // Most testable first: logins, payments and APIs ahead of the main website.
    const services = [...p.services].sort((a, b) => KIND_PRIORITY.indexOf(a.kind) - KIND_PRIORITY.indexOf(b.kind));
    if (!type.length && services.length) {
      const specific = services.filter((s) => s.kind !== 'website');
      const types = (specific.length ? specific : services).map((s) =>
        s.kind === 'other' && /^https?:/.test(s.address) ? 'Web application' : TYPE_FROM_KIND[s.kind],
      );
      setType([...new Set(types)]);
    }
    const first = services[0];
    if (!service.trim() && first) setService(first.address ? `${first.name} (${first.address})` : first.name);
  };

  const validate = (): FieldErrors => ({
    'pt-type': type.length ? undefined : 'Choose what you would like tested.',
    'pt-service': service.trim() ? undefined : 'Tell us which service this is.',
    'pt-objective': objective.trim() ? undefined : 'Describe what you want the test to answer.',
    'pt-name': name.trim() ? undefined : 'Enter the authorised contact’s name.',
    'pt-email': isEmail(email) ? undefined : 'Enter a valid email address.',
    'pt-org': org.trim() ? undefined : 'Enter your organisation.',
    'pt-authorised': authorised ? undefined : 'Please confirm you can authorise testing, or ask the person who can.',
  });

  return (
    <>
      <PageHero
        eyebrow="Penetration testing"
        title="Book a penetration test"
        intro="Tell us what you need tested. A practitioner agrees the scope and window with your authorised contact, briefs the owner on the findings and records which fixes passed the retest."
      />

      <section className="pb-24 md:pb-36">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-6">
          <div className="space-y-6 lg:col-span-7">
            <CompanyLookup onConfirm={applyProfile} onClear={() => setProfile(null)} />
            <EnquiryForm
              kind="penetration-test"
              validate={validate}
              getData={() => ({
                type,
                service,
                objective,
                targetDate,
                name,
                role,
                org,
                email,
                phone,
                authorised,
                companyProfile: profile,
              })}
              submitLabel="Send scoping request"
              sentTitle="Scoping request received"
              sentBody={
                <p>
                  A practitioner will contact {name || 'your authorised contact'} to agree the scope and testing window.
                  Nothing is tested until that is agreed in writing.
                </p>
              }
            >
              {(errors) => (
                <>
                  <div id="pt-type" tabIndex={-1} className="outline-none">
                    <ChipGroup
                      label="What would you like tested?"
                      options={SERVICE_TYPES}
                      value={type}
                      onChange={setType}
                      multiple
                      error={errors['pt-type']}
                    />
                  </div>
                  <Field label="Service name or address" htmlFor="pt-service" error={errors['pt-service']} hint="For example, the customer portal at portal.example.co.uk">
                    <TextInput id="pt-service" value={service} onChange={setService} error={errors['pt-service']} />
                  </Field>
                  <Field label="Testing objective" htmlFor="pt-objective" error={errors['pt-objective']} hint="What should the test answer? For example: could a customer see another customer’s data?">
                    <TextArea id="pt-objective" value={objective} onChange={setObjective} error={errors['pt-objective']} />
                  </Field>
                  <Field label="Target date" htmlFor="pt-date" optional>
                    <TextInput id="pt-date" type="date" value={targetDate} onChange={setTargetDate} />
                  </Field>

                  <div className="border-t border-gray-10 pt-6">
                    <p className="type-h4">Authorised contact</p>
                    <p className="mt-1 text-sm text-gray-60">The person who can approve testing of this service.</p>
                  </div>
                  <div className="grid gap-6 sm:grid-cols-2">
                    <Field label="Name" htmlFor="pt-name" error={errors['pt-name']}>
                      <TextInput id="pt-name" autoComplete="name" value={name} onChange={setName} error={errors['pt-name']} />
                    </Field>
                    <Field label="Role" htmlFor="pt-role" optional>
                      <TextInput id="pt-role" autoComplete="organization-title" value={role} onChange={setRole} />
                    </Field>
                    <Field label="Organisation" htmlFor="pt-org" error={errors['pt-org']}>
                      <TextInput id="pt-org" autoComplete="organization" value={org} onChange={setOrg} error={errors['pt-org']} />
                    </Field>
                    <Field label="Work email" htmlFor="pt-email" error={errors['pt-email']}>
                      <TextInput id="pt-email" type="email" autoComplete="email" value={email} onChange={setEmail} error={errors['pt-email']} />
                    </Field>
                    <Field label="Phone" htmlFor="pt-phone" optional>
                      <TextInput id="pt-phone" type="tel" autoComplete="tel" value={phone} onChange={setPhone} />
                    </Field>
                  </div>
                  <div>
                    <label className="flex cursor-pointer items-start gap-3 text-[0.9375rem]">
                      <input
                        id="pt-authorised"
                        type="checkbox"
                        checked={authorised}
                        onChange={(e) => setAuthorised(e.target.checked)}
                        className="mt-1 h-4 w-4 accent-ink"
                        aria-invalid={errors['pt-authorised'] ? true : undefined}
                      />
                      <span>I can authorise testing of this service, or I am the person who will put Basalt in touch with someone who can.</span>
                    </label>
                    {errors['pt-authorised'] && (
                      <p className="field-error" role="alert">
                        {errors['pt-authorised']}
                      </p>
                    )}
                  </div>
                </>
              )}
            </EnquiryForm>
          </div>

          <aside className="lg:col-span-4 lg:col-start-9">
            <div className="lg:sticky lg:top-28">
              <h2 className="type-h4">What happens next</h2>
              <ol className="mt-6 space-y-6">
                {steps.map((s, i) => (
                  <li key={s.title} className="flex gap-4">
                    <span className="font-mono text-xs leading-6 text-gray-50">0{i + 1}</span>
                    <div>
                      <p className="text-[1.0625rem]">{s.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-gray-60">{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-10 rounded-3xl bg-error-light p-6">
                <p className="text-[1.0625rem]">Under attack right now?</p>
                <p className="mt-1 text-sm text-gray-60">Do not use this form. Go straight to our incident contact page.</p>
                <Link href={routes.underAttack} className="btn btn-primary-sm mt-4">
                  Get help now
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
