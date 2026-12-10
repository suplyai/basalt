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

## Architecture decisions

- Layout follows the Basalt brand brief, which uses the Trustly US homepage as its visual master (type scale, 83rem container, framed media, pill buttons).
- All imagery is generated: hexagonal basalt columns, a nod to the Giant's Causeway in Co. Antrim. No stock photos.
- No testimonials, client logos, statistics or practitioner names until verified ones are supplied; the sample report is labelled illustrative.
- Tailwind breakpoints are all defined in px; mixing rem and px breakpoints mis-orders the media queries.

## Product

- Home, Services, Team, Technology partners, Field notes (index and article), Contact
- Book a penetration test (scoping form) and Under attack (phone first, safe callback, no sales form); both stay visible in the header on every screen size

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- The display font is TWK Lausanne Pan (licensed); Inter stands in until font files are added to `public/fonts` and the `@font-face` block in `index.css` is uncommented.
- Heading classes are `type-h1`…`type-h4` and `type-display`; plain `h-1`…`h-4` are Tailwind height utilities.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
