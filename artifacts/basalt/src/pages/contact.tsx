import { useState } from 'react';
import { Link } from 'wouter';
import { CompanyLookup, ORG_SIZES, type ConfirmedProfile } from '@/components/lookup/CompanyLookup';
import { PageHero } from '@/components/site/Layout';
import { ChipGroup, EnquiryForm, Field, TextArea, TextInput, type FieldErrors } from '@/components/site/forms';
import { contact, routes } from '@/content/site';
import { isEmail } from '@/lib/enquiries';
import { usePageMeta } from '@/lib/meta';

const SIZES = ORG_SIZES;
const SECURITY_VENDORS =
  /crowdstrike|palo alto|zscaler|cloudflare|defender|sentinel|sophos|fortinet|fortigate|okta|duo|mimecast|proofpoint|darktrace|splunk|check point|cisco|barracuda|eset|bitdefender|trend micro|qualys|tenable|rapid7|intune|entra|knowbe4/i;
const TOPICS = [
  'Penetration test',
  'Incident readiness',
  'AI adoption review',
  'Continuing programme',
  'Review of a partner platform',
  'Something else',
] as const;

export default function Contact() {
  usePageMeta({
    title: 'Speak to a consultant | Basalt Cyber Security',
    description: 'Your enquiry goes to a consultant who can scope the work. Advisory work is quoted separately from product licences.',
  });

  const [size, setSize] = useState<(typeof SIZES)[number][]>([]);
  const [topics, setTopics] = useState<(typeof TOPICS)[number][]>([]);
  const [name, setName] = useState('');
  const [org, setOrg] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [tools, setTools] = useState('');
  const [message, setMessage] = useState('');
  const [profile, setProfile] = useState<ConfirmedProfile | null>(null);

  /** Fill in what the visitor has not typed yet from the profile they confirmed. */
  const applyProfile = (p: ConfirmedProfile) => {
    setProfile(p);
    if (!org.trim() && p.name) setOrg(p.name);
    if (!size.length && p.size) setSize([p.size]);
    if (!topics.length) {
      const suggested = TOPICS.filter((t) => p.suggestedFocus.some((f) => f.topic === t));
      if (suggested.length) setTopics(suggested);
    }
    if (!tools.trim()) {
      // Only security-relevant services: email platforms, website protection and named security vendors.
      const seen = p.techSeen.filter((t) => /email$|protection|firewall/i.test(t.role)).map((t) => t.name);
      const vendors = p.toolsMentioned.filter((t) => SECURITY_VENDORS.test(t));
      const named = [...seen, ...vendors].filter(
        (t, i, all) => all.findIndex((u) => u.toLowerCase().includes(t.toLowerCase()) || t.toLowerCase().includes(u.toLowerCase())) === i,
      );
      if (named.length) setTools(named.join(', '));
    }
  };

  const validate = (): FieldErrors => ({
    'c-name': name.trim() ? undefined : 'Enter your name.',
    'c-email': isEmail(email) ? undefined : 'Enter a valid email address.',
    'c-message': message.trim() ? undefined : 'Tell us a little about what you need.',
  });

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Speak to a consultant"
        intro="Your enquiry goes to a consultant who can scope the work, not a sales queue. Tell us where you are, and we will suggest a sensible first step."
      />
      <section className="pb-24 md:pb-36">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-6">
          <div className="space-y-6 lg:col-span-7">
            <CompanyLookup onConfirm={applyProfile} onClear={() => setProfile(null)} />
            <EnquiryForm
              kind="consultant"
              validate={validate}
              getData={() => ({ size, topics, name, org, email, phone, tools, message, companyProfile: profile })}
              submitLabel="Send to a consultant"
              sentTitle="Thank you, it is with a consultant"
              sentBody={<p>A consultant will reply by email, usually with a few questions and a suggested first step.</p>}
            >
              {(errors) => (
                <>
                  <ChipGroup label="Your organisation" options={SIZES} value={size} onChange={setSize} />
                  <ChipGroup label="What is on your mind?" options={TOPICS} value={topics} onChange={setTopics} multiple />
                  <div className="grid gap-6 sm:grid-cols-2">
                    <Field label="Name" htmlFor="c-name" error={errors['c-name']}>
                      <TextInput id="c-name" autoComplete="name" value={name} onChange={setName} error={errors['c-name']} />
                    </Field>
                    <Field label="Organisation" htmlFor="c-org" optional>
                      <TextInput id="c-org" autoComplete="organization" value={org} onChange={setOrg} />
                    </Field>
                    <Field label="Work email" htmlFor="c-email" error={errors['c-email']}>
                      <TextInput id="c-email" type="email" autoComplete="email" value={email} onChange={setEmail} error={errors['c-email']} />
                    </Field>
                    <Field label="Phone" htmlFor="c-phone" optional>
                      <TextInput id="c-phone" type="tel" autoComplete="tel" value={phone} onChange={setPhone} />
                    </Field>
                  </div>
                  <Field
                    label="Security tools you already use"
                    htmlFor="c-tools"
                    optional
                    hint="For example CrowdStrike Falcon, Palo Alto Networks firewalls, Cloudflare or Zscaler."
                  >
                    <TextInput id="c-tools" value={tools} onChange={setTools} />
                  </Field>
                  <Field label="How can we help?" htmlFor="c-message" error={errors['c-message']}>
                    <TextArea id="c-message" rows={5} value={message} onChange={setMessage} error={errors['c-message']} />
                  </Field>
                </>
              )}
            </EnquiryForm>
          </div>

          <aside className="space-y-6 lg:col-span-4 lg:col-start-9">
            <div className="card bg-moss-10 lg:p-8">
              <h2 className="type-h4">What a first conversation looks like</h2>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-gray-60">
                For a small company already using CrowdStrike Falcon, that might mean reviewing endpoint coverage and who
                handles an alert. For a Cloudflare customer, who can reach an application and whether the access policy
                matches the business need.
              </p>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-gray-60">
                Advisory work is quoted separately from product licences.
              </p>
            </div>
            <div className="card border border-gray-20 lg:p-8">
              <h2 className="type-h4">Know what you need tested?</h2>
              <p className="mt-2 text-sm text-gray-60">Go straight to the scoping form.</p>
              <Link href={routes.penTest} className="btn btn-primary-sm mt-4">
                Book a penetration test
              </Link>
            </div>
            <div className="card bg-error-light lg:p-8">
              <h2 className="type-h4">Under attack?</h2>
              <p className="mt-2 text-sm text-gray-60">
                Do not wait for an email. Call{' '}
                <a href={contact.responsePhoneHref} className="link-underline text-ink">
                  {contact.responsePhoneDisplay}
                </a>{' '}
                or open the incident page.
              </p>
              <Link href={routes.underAttack} className="btn btn-outline mt-4">
                Get help now
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
