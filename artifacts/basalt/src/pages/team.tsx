import { ClosingCta } from '@/components/home/ClosingCta';
import { TeamCards } from '@/components/home/TeamCards';
import { PageHero } from '@/components/site/Layout';
import { HexGlyph, Reveal } from '@/components/site/primitives';
import { usePageMeta } from '@/lib/meta';

const profile = [
  { label: 'Name and role', detail: 'The person, not a pool' },
  { label: 'Verified qualifications', detail: 'Checked before they are named in a proposal' },
  { label: 'One relevant engagement', detail: 'Described with the client’s permission' },
  { label: 'How the result was checked', detail: 'The retest or follow-up that proved it held' },
];

const ownership = [
  { role: 'Engagement lead', duty: 'Signs the advice and presents it to your leadership.' },
  { role: 'Technical practitioner', duty: 'Owns the evidence and the retest.' },
  { role: 'Deputy', duty: 'For long-term clients, knows the service and its history.' },
  { role: 'Specialists', duty: 'Named in bids for each work package, with their employer.' },
];

export default function Team() {
  usePageMeta({
    title: 'The team | Basalt Cyber Security',
    description:
      'Every Basalt engagement names who is responsible: an engagement lead who signs the advice, a practitioner who owns the evidence and retest, and a deputy for continuing clients.',
  });

  return (
    <>
      <PageHero
        eyebrow="The team"
        title="Put the people doing the work in view"
        intro="Seniority is tangible when the person who assessed the risk can defend the conclusion in a board meeting and still answer the engineer’s question afterwards. Every engagement and every proposal is built around that moment."
      />

      <section className="pb-24 md:pb-36">
        <div className="container-x">
          <TeamCards />
        </div>
      </section>

      <section className="pb-24 md:pb-36">
        <div className="container-x grid gap-4 md:gap-6 lg:grid-cols-2">
          <Reveal className="card bg-gray-5 lg:p-10">
            <h2 className="type-h2">What you will know about your practitioners</h2>
            <p className="mt-6 text-[1.0625rem] leading-relaxed text-gray-60">
              Their name, role and verified qualifications. And one relevant engagement they can describe, with the
              client&rsquo;s permission: what they were responsible for, the decision they helped the client make, and
              how the result was checked.
            </p>
            <dl className="mt-8 grid gap-3 sm:grid-cols-2">
              {profile.map((p) => (
                <div key={p.label} className="rounded-2xl bg-white p-5">
                  <dt className="text-[0.9375rem] font-medium text-ink">{p.label}</dt>
                  <dd className="mt-1 text-sm text-gray-60">{p.detail}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={0.08} className="card bg-moss-10 lg:p-10">
            <h2 className="type-h2">Named ownership, in writing</h2>
            <ul className="mt-6 divide-y divide-moss-20">
              {ownership.map((o) => (
                <li key={o.role} className="flex gap-4 py-4 first:pt-0">
                  <HexGlyph filled className="mt-1 h-4 w-4 shrink-0 text-moss-50" />
                  <p>
                    <span className="block text-[1.0625rem]">{o.role}</span>
                    <span className="text-[0.9375rem] text-gray-60">{o.duty}</span>
                  </p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="bg-ink py-24 text-white md:py-32">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-6">
          <Reveal className="lg:col-span-5">
            <h2 className="type-h1">How we use AI in our own work</h2>
          </Reveal>
          <Reveal delay={0.08} className="text-[1.125rem] leading-relaxed text-white/80 lg:col-span-6 lg:col-start-7">
            <p>
              Attackers are using AI to find weaknesses faster, so we use it too, carefully. We use AI in our own reviews
              only on data the client has agreed to. A practitioner verifies every material finding, and a named person
              signs the advice.
            </p>
          </Reveal>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
