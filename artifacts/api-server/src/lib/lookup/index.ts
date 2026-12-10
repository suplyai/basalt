/**
 * Company lookup: read a few public pages and public DNS records for a
 * website, then write a profile the visitor can confirm. Typically a few
 * seconds end to end: the pages and DNS are read in parallel, then one call
 * to the language model.
 */
import type { CompanyLookupResult } from "@workspace/api-zod";
import { digestHtml, pickPages, type PageDigest } from "./html";
import { ProfileUnavailableError, writeProfile } from "./profile";
import { BlockedTargetError, FetchFailedError, assertAllowedUrl, safeGet, type FetchedPage } from "./safe-fetch";
import { detectTech, firstLook, hasSecurityTxt, organisationDomain, readDns } from "./signals";

export { BlockedTargetError } from "./safe-fetch";
export { ProfileUnavailableError } from "./profile";

/** The address given cannot be looked up (bad format, or not a public site). */
export class InvalidWebsiteError extends Error {}
/** Nothing could be read at the address. */
export class UnreadableWebsiteError extends Error {}

const HTML_ACCEPT = "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5";

export function normaliseWebsite(input: string): URL {
  const trimmed = input.trim().replace(/\s+/g, "");
  if (!trimmed) throw new InvalidWebsiteError("Enter your company website.");
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  } catch {
    throw new InvalidWebsiteError("That does not look like a website address.");
  }
  if (url.protocol === "http:") url.protocol = "https:";
  try {
    assertAllowedUrl(url);
  } catch (e) {
    throw new InvalidWebsiteError(e instanceof Error ? e.message : "That address cannot be read.");
  }
  url.hostname = url.hostname.toLowerCase();
  url.pathname = "/";
  url.search = "";
  url.hash = "";
  return url;
}

function isHtml(page: FetchedPage): boolean {
  const type = String(page.headers["content-type"] ?? "");
  return page.status >= 200 && page.status < 300 && (!type || /html/i.test(type)) && page.body.length > 0;
}

async function readHtml(href: string): Promise<FetchedPage> {
  const page = await safeGet(href, { timeoutMs: 6000, maxBytes: 2_000_000, accept: HTML_ACCEPT });
  if (!isHtml(page)) throw new FetchFailedError("Not an HTML page");
  return page;
}

/**
 * Reads the homepage. A bare domain and its www. name are tried at the same
 * time, because one of them often hangs; plain http is the last resort.
 */
async function readHome(start: URL): Promise<FetchedPage | null> {
  const host = start.hostname;
  const first = host.startsWith("www.") ? [start.href] : [start.href, `https://www.${host}/`];
  const attempts = [first, [`http://${host}/`]];
  for (const group of attempts) {
    try {
      return await Promise.any(group.map(readHtml));
    } catch (e) {
      const errors = e instanceof AggregateError ? e.errors : [e];
      const blocked = errors.find((err) => err instanceof BlockedTargetError);
      if (blocked) throw new InvalidWebsiteError((blocked as Error).message);
    }
  }
  return null;
}

async function readPage(href: string): Promise<PageDigest | null> {
  try {
    const page = await safeGet(href, { timeoutMs: 2500, maxBytes: 1_500_000, accept: HTML_ACCEPT });
    return isHtml(page) ? digestHtml(page.body, page.url, 2500) : null;
  } catch {
    return null;
  }
}

const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const CACHE_MAX = 300;
const cache = new Map<string, { at: number; result: CompanyLookupResult }>();

export function cachedLookup(host: string): CompanyLookupResult | null {
  const hit = cache.get(host);
  if (!hit) return null;
  if (Date.now() - hit.at > CACHE_TTL_MS) {
    cache.delete(host);
    return null;
  }
  return hit.result;
}

function remember(host: string, result: CompanyLookupResult) {
  if (result.status !== "complete") return;
  cache.delete(host);
  cache.set(host, { at: Date.now(), result });
  while (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value!);
}

/** Milliseconds from the start of a lookup to each step, for the server log only. */
const timings = new WeakMap<CompanyLookupResult, Record<string, number>>();
export function timingsOf(result: CompanyLookupResult): Record<string, number> | undefined {
  return timings.get(result);
}

export async function lookupCompany(start: URL): Promise<CompanyLookupResult> {
  const began = Date.now();
  const t: Record<string, number> = {};
  const mark = <T>(step: string) => (value: T) => {
    t[step] = Date.now() - began;
    return value;
  };
  const domain = organisationDomain(start.hostname);
  const dnsPromise = readDns(domain).then(mark("dns"));

  const home = await readHome(start).then(mark("home"));
  if (!home) {
    const dnsFacts = await dnsPromise;
    if (!dnsFacts.mx.length && !dnsFacts.spf) {
      throw new UnreadableWebsiteError(`We could not find a website at ${start.hostname}.`);
    }
    return {
      status: "partial",
      domain,
      website: start.href,
      pagesRead: [],
      elapsedMs: Date.now() - began,
      message: `We could not read ${start.hostname}. Some sites block automated visitors. The form below still works.`,
      firstLook: firstLook(domain, null, dnsFacts, false),
      techSeen: detectTech(null, dnsFacts),
    };
  }

  const homeDigest = digestHtml(home.body, home.url, 6000);
  if (`${homeDigest.text}${homeDigest.description}${homeDigest.structuredData}`.length < 200) {
    // A holding page or a bot check: there is nothing to summarise, so do not pay for a profile.
    const dnsFacts = await dnsPromise;
    return {
      status: "partial",
      domain,
      website: home.url,
      pagesRead: [home.url],
      elapsedMs: Date.now() - began,
      message: `${new URL(home.url).hostname} shows very little to automated visitors, so we could not write a profile. The form below still works.`,
      firstLook: firstLook(domain, home, dnsFacts, await hasSecurityTxt(new URL(home.url).origin)),
      techSeen: detectTech(home, dnsFacts),
    };
  }
  const extra = pickPages(homeDigest.links, home.url, 3);
  const origin = new URL(home.url).origin;
  // security.txt only feeds the public-records panel, so the profile does not wait for it.
  const securityTxtPromise = hasSecurityTxt(origin).then(mark("securityTxt"));
  const [subpages, dnsFacts] = await Promise.all([Promise.all(extra.map(readPage)).then(mark("pages")), dnsPromise]);
  const pages = [homeDigest, ...subpages.filter((p): p is PageDigest => p !== null)];
  const techSeen = detectTech(home, dnsFacts);
  const profilePromise = writeProfile(home.url, pages, techSeen).then(mark("profile"));
  profilePromise.catch(() => undefined);
  const base = {
    domain,
    website: home.url,
    pagesRead: pages.map((p) => p.url),
    firstLook: firstLook(domain, home, dnsFacts, await securityTxtPromise),
    techSeen,
  };

  try {
    const profile = await profilePromise;
    const result: CompanyLookupResult = { ...base, status: "complete", elapsedMs: Date.now() - began, profile };
    timings.set(result, t);
    remember(start.hostname, result);
    return result;
  } catch (e) {
    if (e instanceof ProfileUnavailableError && !process.env["OPENAI_API_KEY"]) throw e;
    return {
      ...base,
      status: "partial",
      elapsedMs: Date.now() - began,
      message: "We read your website but could not write the summary just now. The form below still works.",
    };
  }
}
