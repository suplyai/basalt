/**
 * Facts anyone can see about a domain: its public DNS records, the headers its
 * website sends, and whether it publishes security.txt. These are worked out
 * here in code, not by the language model, so they are exact.
 */
import type { FirstLookItem, TechSeen } from "@workspace/api-zod";
import { safeGet, type FetchedPage } from "./safe-fetch";

const PARTNERS = new Set(["Cloudflare", "CrowdStrike", "Palo Alto Networks", "Zscaler"]);

/** Second-level public suffixes common in Basalt's markets, for finding the organisation's domain. */
const TWO_PART_SUFFIXES = new Set([
  "co.uk",
  "org.uk",
  "ac.uk",
  "gov.uk",
  "ltd.uk",
  "plc.uk",
  "net.uk",
  "nhs.uk",
  "police.uk",
  "sch.uk",
  "me.uk",
  "com.au",
  "co.nz",
  "co.za",
  "com.br",
  "co.jp",
  "co.in",
  "com.sg",
]);

export function organisationDomain(host: string): string {
  const labels = host.toLowerCase().replace(/^www\./, "").split(".");
  const lastTwo = labels.slice(-2).join(".");
  return labels.slice(TWO_PART_SUFFIXES.has(lastTwo) ? -3 : -2).join(".");
}

type DohAnswer = { type: number; data: string };

async function doh(name: string, type: "MX" | "TXT"): Promise<string[] | null> {
  try {
    const url = new URL("https://cloudflare-dns.com/dns-query");
    url.searchParams.set("name", name);
    url.searchParams.set("type", type);
    const res = await safeGet(url, { timeoutMs: 3000, maxBytes: 64_000, accept: "application/dns-json" });
    if (res.status !== 200) return null;
    const json = JSON.parse(res.body) as { Status: number; Answer?: DohAnswer[] };
    if (json.Status !== 0 && json.Status !== 3) return null;
    const wanted = type === "MX" ? 15 : 16;
    return (json.Answer ?? [])
      .filter((a) => a.type === wanted)
      .map((a) =>
        type === "TXT"
          ? a.data.replace(/"\s+"/g, "").replace(/^"|"$/g, "")
          : (a.data.split(/\s+/)[1] ?? "").replace(/\.$/, "").toLowerCase(),
      );
  } catch {
    return null;
  }
}

export type DnsFacts = { mx: string[]; spf: string | null; dmarc: string | null; ok: boolean };

export async function readDns(domain: string): Promise<DnsFacts> {
  const [mx, txt, dmarcTxt] = await Promise.all([doh(domain, "MX"), doh(domain, "TXT"), doh(`_dmarc.${domain}`, "TXT")]);
  return {
    mx: mx ?? [],
    spf: txt?.find((t) => /^v=spf1\b/i.test(t)) ?? null,
    dmarc: dmarcTxt?.find((t) => /^v=DMARC1\b/i.test(t)) ?? null,
    ok: mx !== null && txt !== null && dmarcTxt !== null,
  };
}

export async function hasSecurityTxt(origin: string): Promise<boolean> {
  try {
    const res = await safeGet(new URL("/.well-known/security.txt", origin), {
      timeoutMs: 2500,
      maxBytes: 32_000,
      accept: "text/plain",
    });
    const type = String(res.headers["content-type"] ?? "");
    return res.status === 200 && !/html/i.test(type) && /^\s*contact\s*:/im.test(res.body);
  } catch {
    return false;
  }
}

const MAIL_PROVIDERS: [RegExp, string][] = [
  [/mail\.protection\.outlook\.com$/, "Microsoft 365"],
  [/(google|googlemail)\.com$/, "Google Workspace"],
  [/mimecast/, "Mimecast"],
  [/pphosted\.com$|ppe-hosted\.com$/, "Proofpoint"],
  [/messagelabs\.com$/, "Broadcom Email Security.cloud"],
  [/barracudanetworks\.com$/, "Barracuda"],
  [/zoho\.(com|eu)$/, "Zoho Mail"],
  [/secureserver\.net$/, "GoDaddy email"],
  [/ionos\.|1and1\./, "IONOS email"],
];

const SPF_SENDERS: [RegExp, string][] = [
  [/salesforce\.com|exacttarget\.com/, "Salesforce"],
  [/hubspotemail\.net|hubspot/, "HubSpot"],
  [/sendgrid\.net/, "SendGrid"],
  [/mailgun\.org/, "Mailgun"],
  [/mcsv\.net|mailchimp/, "Mailchimp"],
  [/mandrillapp\.com/, "Mailchimp Transactional"],
  [/zendesk\.com/, "Zendesk"],
  [/freshdesk\.com/, "Freshdesk"],
  [/amazonses\.com/, "Amazon SES"],
  [/servers\.outbound\.mailjet|mailjet/, "Mailjet"],
  [/xero\.com/, "Xero"],
  [/intuit\.com/, "QuickBooks"],
  [/sage\.com/, "Sage"],
  [/docusign/, "DocuSign"],
  [/atlassian/, "Atlassian"],
  [/klaviyo/, "Klaviyo"],
  [/campaignmonitor|cmail/, "Campaign Monitor"],
  [/dotdigital|dotmailer/, "Dotdigital"],
];

function header(page: FetchedPage, name: string): string {
  const v = page.headers[name];
  return Array.isArray(v) ? v.join(", ") : String(v ?? "");
}

export function detectTech(home: FetchedPage | null, dnsFacts: DnsFacts): TechSeen[] {
  const found = new Map<string, string>();
  const add = (name: string, role: string) => {
    if (!found.has(name)) found.set(name, role);
  };

  const provider = dnsFacts.mx
    .map((host) => MAIL_PROVIDERS.find(([re]) => re.test(host))?.[1])
    .find(Boolean);
  if (provider) add(provider, "Email");

  const includes = [...(dnsFacts.spf ?? "").matchAll(/(?:include|redirect)[:=]([^\s]+)/gi)].map((m) => m[1]!.toLowerCase());
  for (const inc of includes) {
    if (/protection\.outlook\.com/.test(inc)) add("Microsoft 365", "Email");
    else if (/_spf\.google\.com/.test(inc)) add("Google Workspace", "Email");
    else {
      const sender = SPF_SENDERS.find(([re]) => re.test(inc))?.[1];
      if (sender) add(sender, "Allowed to send email as you");
    }
  }

  if (home) {
    const server = header(home, "server").toLowerCase();
    const has = (h: string) => header(home, h) !== "";
    if (has("cf-ray") || server.includes("cloudflare")) add("Cloudflare", "Website protection and delivery");
    else if (server.includes("akamai") || has("x-akamai-transformed")) add("Akamai", "Website protection and delivery");
    else if (has("x-amz-cf-id")) add("Amazon CloudFront", "Website delivery");
    else if (has("x-azure-ref")) add("Azure Front Door", "Website delivery");
    else if (has("x-sucuri-id")) add("Sucuri", "Website firewall");
    else if (has("x-iinfo") || /incap_ses|visid_incap/.test(header(home, "set-cookie"))) add("Imperva", "Website firewall");
    else if (has("x-served-by") && /cache-/.test(header(home, "x-served-by"))) add("Fastly", "Website delivery");
    if (has("x-vercel-id")) add("Vercel", "Website hosting");
    if (has("x-nf-request-id")) add("Netlify", "Website hosting");

    const html = home.body;
    const platforms: [RegExp, string][] = [
      [/\/wp-content\/|\/wp-includes\//, "WordPress"],
      [/cdn\.shopify\.com|Shopify\.theme/, "Shopify"],
      [/static\.wixstatic\.com|wix-code/i, "Wix"],
      [/static1?\.squarespace\.com/, "Squarespace"],
      [/assets\.website-files\.com|data-wf-site/, "Webflow"],
      [/\/umbraco\//i, "Umbraco"],
      [/sitecore/i, "Sitecore"],
      [/Drupal\.settings|\/sites\/default\/files\//, "Drupal"],
      [/\/media\/jui\/|Joomla!/, "Joomla"],
      [/Magento|mage\/cookies/, "Magento"],
      [/hs-scripts\.com|hubspot\.net\/hub/, "HubSpot"],
      [/\/_next\/static\//, "Next.js"],
    ];
    const platform = platforms.find(([re]) => re.test(html));
    if (platform) add(platform[1], platform[1] === "HubSpot" ? "Marketing platform" : "Website platform");
  }

  return [...found].map(([name, role]) => ({ name, role, partner: PARTNERS.has(name) }));
}

export function firstLook(
  domain: string,
  home: FetchedPage | null,
  dnsFacts: DnsFacts,
  securityTxt: boolean,
): FirstLookItem[] {
  const items: FirstLookItem[] = [];

  if (home) {
    const host = new URL(home.url).hostname;
    if (home.url.startsWith("https:")) {
      items.push({ id: "https", label: "Your website uses HTTPS", status: "good", detail: `Connections to ${host} are encrypted.` });
      const hsts = /max-age=(\d+)/i.exec(String(home.headers["strict-transport-security"] ?? ""));
      if (hsts && Number(hsts[1]) > 0) {
        items.push({
          id: "hsts",
          label: "Browsers are told to insist on HTTPS",
          status: "good",
          detail: "Your site sends an HSTS header, so return visits cannot be downgraded to an unencrypted connection.",
        });
      } else {
        items.push({
          id: "hsts",
          label: "Browsers are not told to insist on HTTPS",
          status: "attention",
          detail: "There is no HSTS header, so a visitor on a hostile network could be served an unencrypted copy of the site.",
        });
      }
    } else {
      items.push({
        id: "https",
        label: "Your website loads without HTTPS",
        status: "attention",
        detail: `${host} did not redirect us to an encrypted connection.`,
      });
    }
    items.push(
      securityTxt
        ? {
            id: "security-txt",
            label: "You publish a security contact",
            status: "good",
            detail: "A security.txt file tells researchers how to report a vulnerability to you.",
          }
        : {
            id: "security-txt",
            label: "No published security contact",
            status: "info",
            detail: "There is no security.txt file, so someone who finds a weakness has no clear way to tell you.",
          },
    );
  }

  if (dnsFacts.ok) {
    const receivesMail = dnsFacts.mx.length > 0;
    if (dnsFacts.spf) {
      const allowsAll = /\+all\b/i.test(dnsFacts.spf);
      items.push({
        id: "spf",
        label: allowsAll ? "Your SPF record allows anyone to send" : "Your domain lists who can send its email",
        status: allowsAll ? "attention" : "good",
        detail: allowsAll
          ? `The SPF record for ${domain} ends in +all, so it does not restrict senders.`
          : `An SPF record names the services allowed to send email as ${domain}.`,
      });
    } else if (receivesMail) {
      items.push({
        id: "spf",
        label: "No SPF record",
        status: "attention",
        detail: `Nothing lists which services may send email as ${domain}.`,
      });
    }

    const policy = /\bp=(\w+)/i.exec(dnsFacts.dmarc ?? "")?.[1]?.toLowerCase();
    if (policy === "reject" || policy === "quarantine") {
      items.push({
        id: "dmarc",
        label: `Spoofed email is ${policy === "reject" ? "rejected" : "sent to spam"}`,
        status: "good",
        detail: `A DMARC policy (p=${policy}) tells mail servers what to do with email that pretends to come from ${domain}.`,
      });
    } else if (policy === "none") {
      items.push({
        id: "dmarc",
        label: "DMARC is set to monitor only",
        status: "attention",
        detail: `Email pretending to come from ${domain} is reported but not blocked (p=none).`,
      });
    } else if (receivesMail || dnsFacts.spf) {
      items.push({
        id: "dmarc",
        label: "No DMARC policy",
        status: "attention",
        detail: `Nothing tells mail servers to reject email that pretends to come from ${domain}, which makes invoice and payment fraud easier.`,
      });
    }
  }

  return items;
}
