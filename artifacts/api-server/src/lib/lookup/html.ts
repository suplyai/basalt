/**
 * Turns a fetched HTML page into a compact digest for the profile writer:
 * title, meta description, structured data, headings, visible text and
 * same-site links. Regex-based on purpose: we only need readable text, and
 * nothing from the page is ever executed or rendered.
 */

export type PageLink = { href: string; text: string };

export type PageDigest = {
  url: string;
  title: string;
  description: string;
  siteName: string;
  headings: string[];
  structuredData: string;
  text: string;
  links: PageLink[];
};

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
  ndash: "–",
  mdash: "—",
  hellip: "…",
  pound: "£",
  euro: "€",
  copy: "©",
  reg: "®",
  trade: "™",
  bull: "•",
  middot: "·",
};

export function decodeEntities(input: string): string {
  return input.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === "#") {
      const n = code[1]?.toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : match;
    }
    return NAMED_ENTITIES[code.toLowerCase()] ?? match;
  });
}

function clean(input: string): string {
  return decodeEntities(input.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

function attr(tag: string, name: string): string {
  const m = new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag);
  return decodeEntities(m?.[2] ?? m?.[3] ?? m?.[4] ?? "").trim();
}

const ORG_TYPES =
  /Organization|Corporation|LocalBusiness|ProfessionalService|Store|Restaurant|MedicalBusiness|EducationalOrganization|GovernmentOrganization|NGO|LegalService|FinancialService|InsuranceAgency|AccountingService|Brand/i;
const ORG_KEYS = [
  "@type",
  "name",
  "legalName",
  "alternateName",
  "description",
  "slogan",
  "url",
  "address",
  "areaServed",
  "foundingDate",
  "numberOfEmployees",
  "knowsAbout",
  "parentOrganization",
  "sameAs",
];

function structuredOrganisations(html: string): string {
  const out: Record<string, unknown>[] = [];
  const visit = (node: unknown) => {
    if (!node || typeof node !== "object" || out.length >= 3) return;
    if (Array.isArray(node)) {
      node.forEach(visit);
      return;
    }
    const obj = node as Record<string, unknown>;
    if (Array.isArray(obj["@graph"])) visit(obj["@graph"]);
    const type = obj["@type"];
    const typeText = Array.isArray(type) ? type.join(" ") : String(type ?? "");
    if (ORG_TYPES.test(typeText)) {
      const picked: Record<string, unknown> = {};
      for (const k of ORG_KEYS) if (obj[k] !== undefined) picked[k] = obj[k];
      out.push(picked);
    }
  };
  for (const m of html.matchAll(/<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      visit(JSON.parse(m[1] ?? ""));
    } catch {
      // Ignore malformed structured data.
    }
  }
  return out.length ? JSON.stringify(out).slice(0, 1500) : "";
}

const SKIP_EXTENSIONS = /\.(pdf|jpe?g|png|gif|webp|svg|zip|docx?|xlsx?|pptx?|mp4|mp3|ics|xml|json)$/i;

export function sameSite(a: string, b: string): boolean {
  return a.replace(/^www\./, "") === b.replace(/^www\./, "");
}

export function digestHtml(html: string, pageUrl: string, maxText = 6000): PageDigest {
  const base = new URL(pageUrl);
  const title = clean(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "");

  const meta: Record<string, string> = {};
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const key = (attr(m[0], "name") || attr(m[0], "property")).toLowerCase();
    const content = attr(m[0], "content");
    if (key && content && !meta[key]) meta[key] = content;
  }

  const structuredData = structuredOrganisations(html);

  let body = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg|template|iframe|canvas|select)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<head\b[\s\S]*?<\/head>/i, " ");

  const headings = [...body.matchAll(/<h([1-3])\b[^>]*>([\s\S]*?)<\/h\1>/gi)]
    .map((m) => clean(m[2] ?? ""))
    .filter((h) => h.length > 1 && h.length < 160)
    .slice(0, 20);

  const links: PageLink[] = [];
  const seen = new Set<string>();
  for (const m of body.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const raw = attr(m[1] ?? "", "href");
    if (!raw || /^(mailto:|tel:|javascript:|#)/i.test(raw)) continue;
    let href: URL;
    try {
      href = new URL(raw, base);
    } catch {
      continue;
    }
    if (href.protocol !== "https:" && href.protocol !== "http:") continue;
    href.hash = "";
    const text = clean(m[2] ?? "") || attr(m[1] ?? "", "aria-label") || attr(m[1] ?? "", "title");
    const key = href.href;
    if (seen.has(key)) continue;
    seen.add(key);
    links.push({ href: key, text: text.slice(0, 80) });
    if (links.length >= 250) break;
  }

  body = body
    .replace(/<(br|hr)\b[^>]*>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6]|section|article|header|footer|nav|tr|td|th|dd|dt|blockquote|address|figcaption|label|button)>/gi, "\n")
    .replace(/<[^>]*>/g, " ");
  const lines: string[] = [];
  const seenLines = new Set<string>();
  for (const line of decodeEntities(body).split("\n")) {
    const t = line.replace(/\s+/g, " ").trim();
    if (t.length < 2 || seenLines.has(t)) continue;
    seenLines.add(t);
    lines.push(t);
  }
  let text = lines.join("\n");
  if (text.length > maxText) text = `${text.slice(0, maxText)}…`;

  return {
    url: pageUrl,
    title,
    description: meta["description"] ?? meta["og:description"] ?? "",
    siteName: meta["og:site_name"] ?? meta["application-name"] ?? "",
    headings,
    structuredData,
    text,
    links: links.filter((l) => !SKIP_EXTENSIONS.test(new URL(l.href).pathname)),
  };
}

const PAGE_PATTERNS: { group: string; score: number; re: RegExp }[] = [
  { group: "about", score: 10, re: /about|who-we-are|our-story|our-company|company|history|^\/?us\/?$/i },
  { group: "offer", score: 8, re: /services|what-we-do|solutions|products|platform|capabilit|expertise|offering/i },
  { group: "sectors", score: 5, re: /sectors|industries|clients|customers|case-stud|our-work|portfolio/i },
  { group: "privacy", score: 4, re: /privacy|data-protection|gdpr|cookie/i },
  { group: "contact", score: 4, re: /contact|locations|offices|find-us/i },
  { group: "careers", score: 2, re: /careers|jobs|join-us|vacancies/i },
];

/** Picks up to `limit` same-site pages most likely to describe the company, one per kind. */
export function pickPages(links: PageLink[], home: string, limit = 3): string[] {
  const homeUrl = new URL(home);
  const best = new Map<string, { href: string; score: number }>();
  for (const link of links) {
    const url = new URL(link.href);
    if (!sameSite(url.hostname, homeUrl.hostname)) continue;
    if (url.pathname === "/" || url.pathname === homeUrl.pathname) continue;
    const depth = url.pathname.split("/").filter(Boolean).length;
    if (depth > 3) continue;
    const haystack = `${url.pathname} ${link.text}`;
    for (const p of PAGE_PATTERNS) {
      if (!p.re.test(haystack)) continue;
      const score = p.score - depth - (url.search ? 2 : 0);
      const current = best.get(p.group);
      if (!current || score > current.score) best.set(p.group, { href: url.href, score });
      break;
    }
  }
  return [...best.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((p) => p.href);
}
