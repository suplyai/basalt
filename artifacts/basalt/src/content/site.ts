/**
 * Site-wide facts in one place.
 *
 * TODO before launch: the response number and email address below are
 * placeholders. The freephone number is in Ofcom's range reserved for TV and
 * film (0808 157 0xxx), so it cannot ring anyone by accident. Replace it with
 * Basalt's own 0800 number, and the email with a real inbox.
 */
export const contact = {
  responsePhoneDisplay: '0808 157 0000',
  responsePhoneHref: 'tel:+448081570000',
  responseHours: '24 hours a day, 7 days a week, 365 days a year',
  responseHoursShort: 'Open 24/7, 365 days a year. Free to call.',
  enquiriesEmail: 'hello@basalt.example',
  location: 'Northern Ireland',
} as const;

export type Accreditation = {
  id: string;
  name: string;
  detail: string;
  /** Certificate or registration number. Shown when set; leave empty until confirmed. */
  reference?: string;
  /** Official badge artwork issued with the certificate, e.g. '/accreditations/cyber-essentials.png'. */
  badge?: string;
};

/**
 * Accreditations listed at the bottom of the footer.
 *
 * TODO before launch: list only what Basalt holds today, and add each
 * certificate or ICO registration number. The Cyber Essentials marks may only
 * be shown with a current certificate, using the artwork issued with it. The
 * ICO does not allow its logo to be used, so that entry stays text only.
 */
export const accreditations: Accreditation[] = [
  { id: 'cyber-essentials', name: 'Cyber Essentials', detail: 'Certified' },
  { id: 'cyber-essentials-plus', name: 'Cyber Essentials Plus', detail: 'Certified' },
  { id: 'defence-cyber-certification', name: 'Defence Cyber Certification', detail: 'Level 0' },
  { id: 'ni-cyber', name: 'NI Cyber', detail: 'Member' },
  { id: 'ico', name: 'Registered with the ICO', detail: 'Information Commissioner’s Office' },
];

export const routes = {
  home: '/',
  services: '/services',
  team: '/team',
  fieldNotes: '/field-notes',
  fieldNote: '/field-notes/how-quickly-could-you-fix-your-most-exposed-service',
  partners: '/partners',
  contact: '/contact',
  penTest: '/book-a-penetration-test',
  underAttack: '/under-attack',
} as const;

export type Partner = {
  id: string;
  name: string;
  logo: string;
  /** Rendered logo height in rem, to balance the four marks optically. */
  logoHeight: number;
  focus: string;
  summary: string;
};

/**
 * Technology partners. Each mark appears next to the service it relates to.
 * Logos are the vendors' own artwork; follow each partner programme's brand
 * guidelines when changing size, colour or placement.
 */
export const partners: Partner[] = [
  {
    id: 'crowdstrike',
    name: 'CrowdStrike',
    logo: '/partners/crowdstrike.svg',
    logoHeight: 1.9,
    focus: 'Endpoint and incident readiness',
    summary:
      'Falcon incident readiness and investigation: review endpoint coverage, who handles an alert, and how quickly a suspicious host can be contained.',
  },
  {
    id: 'palo-alto-networks',
    name: 'Palo Alto Networks',
    logo: '/partners/palo-alto-networks.svg',
    logoHeight: 1.45,
    focus: 'Network and firewall policy',
    summary:
      'Check firewall and network policy against what the business actually needs, then test what the perimeter really allows through.',
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    logo: '/partners/cloudflare.svg',
    logoHeight: 2.1,
    focus: 'Application and access reviews',
    summary:
      'Review who can reach an application, how it is protected at the edge, and whether the access policy matches the business need.',
  },
  {
    id: 'zscaler',
    name: 'Zscaler',
    logo: '/partners/zscaler.svg',
    logoHeight: 1.55,
    focus: 'Zero trust access',
    summary:
      'Review zero trust access policy: which users and devices can reach which internal applications, and whether that holds when tested.',
  },
];

export type NavLink = { label: string; href: string; description?: string };
export type NavGroup = {
  label: string;
  links: NavLink[];
  feature?: { eyebrow: string; title: string; href: string; cta: string };
};

export const nav: (NavGroup | NavLink)[] = [
  {
    label: 'Services',
    links: [
      {
        label: 'Penetration testing',
        href: '/services#penetration-testing',
        description: 'Applications, APIs, cloud and AI-enabled workflows',
      },
      {
        label: 'Incident readiness',
        href: '/services#readiness',
        description: 'Rehearse the decisions with the people who would make them',
      },
      {
        label: 'AI adoption review',
        href: '/services#ai',
        description: 'What your tools can reach, and who can switch them off',
      },
      {
        label: 'Continuing programme',
        href: '/services#programme',
        description: 'A named lead, a testing calendar and board briefings',
      },
      {
        label: 'Technology partners',
        href: '/partners',
        description: 'CrowdStrike, Palo Alto Networks, Cloudflare and Zscaler',
      },
    ],
    feature: {
      eyebrow: 'Start here',
      title: 'Scope a penetration test for one service.',
      href: routes.penTest,
      cta: 'Book a penetration test',
    },
  },
  {
    label: 'Who we help',
    links: [
      {
        label: 'Small businesses',
        href: '/services#small-businesses',
        description: 'Start with one risk and a fixed scope',
      },
      {
        label: 'Growing organisations',
        href: '/services#growing-organisations',
        description: 'Support for an in-house team',
      },
      {
        label: 'Enterprise and government',
        href: '/services#enterprise-government',
        description: 'Appoint a continuing, named team',
      },
    ],
    feature: {
      eyebrow: 'Field note',
      title: 'How quickly could you fix your most exposed service?',
      href: routes.fieldNote,
      cta: 'Read the briefing',
    },
  },
  { label: 'Team', href: routes.team },
  { label: 'Field notes', href: routes.fieldNotes },
  { label: 'Contact', href: routes.contact },
];

export const isGroup = (item: NavGroup | NavLink): item is NavGroup =>
  'links' in item;
