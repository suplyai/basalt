# Basalt Cyber Security

Marketing site for Basalt, a Northern Irish cyber security practice: penetration testing, incident readiness and AI adoption reviews, with routes to book a test or get help during an attack.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `PORT=23076 BASE_PATH=/ pnpm --filter @workspace/basalt run dev` — run the marketing site
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Site env: `VITE_ENQUIRY_ENDPOINT` — URL the site's forms POST JSON to; without it, production forms show the phone and email fallback
- API secret: `OPENAI_API_KEY` — used only by the API server for the website lookup; without it the lookup answers 503 and the forms work as before
- Optional API env: `OPENAI_MODEL` (default `gpt-5.4-mini`), `LOOKUP_PER_IP_LIMIT` (default 6 per 10 minutes), `LOOKUP_HOURLY_LIMIT` (default 150 lookups an hour, a cap on OpenAI spend)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/basalt/src/content/site.ts` — contact details (placeholders), routes, partners, nav
- `artifacts/basalt/src/index.css` — design tokens (palette, type scale, 83rem grid) and component classes
- `artifacts/basalt/src/lib/causeway.ts` — canvas renderer for the Giant's Causeway hex-column artwork
- `artifacts/basalt/src/components/home/` — homepage sections; `src/pages/` — routes
- `artifacts/basalt/public/partners/` — partner logos (CrowdStrike, Palo Alto Networks, Cloudflare, Zscaler)
- `artifacts/api-server/src/lib/lookup/` — website lookup: `safe-fetch.ts` (SSRF-safe fetcher), `html.ts` (page digest), `signals.ts` (DNS, headers, security.txt), `profile.ts` (OpenAI), `limits.ts` (rate limits)
- `artifacts/basalt/src/components/lookup/CompanyLookup.tsx` — the "Start with your website" step and review

## Architecture decisions

- Layout follows the Basalt brand brief, which uses the Trustly US homepage as its visual master (type scale, 83rem container, framed media, pill buttons).
- All imagery is generated: hexagonal basalt columns, a nod to the Giant's Causeway in Co. Antrim. No stock photos.
- No testimonials, client logos, statistics or practitioner names until verified ones are supplied; the sample report is labelled illustrative.
- Tailwind breakpoints are all defined in px; mixing rem and px breakpoints mis-orders the media queries.

## Product

- Home, Services, Team, Technology partners, Field notes (index and article), Contact
- Book a penetration test (scoping form) and Under attack (phone first, safe callback, no sales form); both stay visible in the header on every screen size
- Website lookup on the contact and pen-test forms: the visitor gives their website, `POST /api/company-lookup` reads a few public pages and public DNS records, OpenAI writes a profile, and the visitor corrects and confirms it; confirming fills in the form and the profile is sent with the enquiry

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- The display font is TWK Lausanne Pan (licensed); Inter stands in until font files are added to `public/fonts` and the `@font-face` block in `index.css` is uncommented.
- Heading classes are `type-h1`…`type-h4` and `type-display`; plain `h-1`…`h-4` are Tailwind height utilities.
- The lookup fetches visitor-supplied URLs, so every request goes through `safeGet` in `safe-fetch.ts`, which refuses private, loopback and metadata addresses at connect time. Do not swap it for plain `fetch`.
- The profile is written as three OpenAI calls in parallel (see `PARTS` in `profile.ts`); one long answer took about twice as long.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
