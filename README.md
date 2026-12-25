# Monarch

Monarch is a curated AI engineering learning and discovery platform: structured roadmaps, a selective resource library, original field notes and comparisons, GitHub project discovery, videos, and a student hub, with accounts for tracking progress, bookmarks, and private collections.

## Stack

- **Next.js 16** (App Router, React 19, strict TypeScript)
- **Tailwind CSS v4** with a dark editorial design system (Lexend + self-hosted Maple Mono)
- **Bun** (`bun@1.4.4`)
- **Neon PostgreSQL + Drizzle ORM** in production; embedded **PGlite** for local development
- **Better Auth**: email/password plus optional Google and GitHub OAuth
- **Zod**, **React Hook Form**, **Lucide** icons, **Sonner** toasts, **Resend** email

## Getting started

Requirements: [Bun](https://bun.sh/) 1.4+.

```bash
bun install
cp .env.example .env.local
bun run db:setup
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

**No cloud credentials are required for local development.** Without `DATABASE_URL`, Monarch runs on an embedded PGlite database in `./.monarch-data` (gitignored), using the same PostgreSQL schema and migrations as Neon. The database must be migrated and seeded once with `bun run db:setup`.

`.env.local` is optional for local development: auth falls back to a development secret, social sign-in stays hidden unless OAuth credentials are set, and password-reset links are logged to the terminal when Resend is not configured. Set `BETTER_AUTH_SECRET`, `DATABASE_URL`, and a verified email sender before deploying.

### Production setup (Neon + Better Auth + Resend)

1. Create a Neon project and set `DATABASE_URL` to its pooled PostgreSQL connection string.
2. Generate a secret with `openssl rand -base64 32` and set `BETTER_AUTH_SECRET` (minimum 32 characters).
3. Set `BETTER_AUTH_URL` to your canonical HTTPS origin (used for auth callbacks, trusted origins, sitemap, and metadata).
4. Optionally enable Google or GitHub sign-in by creating an OAuth app with callback URL `${BETTER_AUTH_URL}/api/auth/callback/google` or `${BETTER_AUTH_URL}/api/auth/callback/github`, then set `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` or `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET`.
5. Set `RESEND_API_KEY` and a verified `EMAIL_FROM` sender to deliver password-reset emails.
6. Set `ADMIN_EMAIL` **before** creating the admin account: a newly signed-up user matching that email is granted the admin role. Existing accounts can be promoted in the database.
7. Run migrations and seed against Neon:

```bash
bun run db:setup
bun run build
bun run start
```

### Environment variables

All variables are defined and validated in `src/lib/env.ts`. See `.env.example` for a ready-to-copy template.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NODE_ENV` | No | `development` (default), `test`, or `production`. Production requires a real database and auth secret. |
| `DATABASE_URL` | Prod | Neon PostgreSQL connection string. Optional in development; when omitted, local PGlite is used. |
| `PGLITE_DATA_DIR` | No | Local PGlite data directory. Default: `./.monarch-data`. Development only. |
| `BETTER_AUTH_SECRET` | Prod | Better Auth signing secret, 32+ characters. Development uses a local fallback. |
| `BETTER_AUTH_URL` | Recommended | Canonical origin for auth callbacks/trusted origins, site metadata, and sitemap. Default: `http://localhost:3000`. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | No | Enables Google OAuth sign-in when both are set. Callback: `${BETTER_AUTH_URL}/api/auth/callback/google`. |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | No | Enables GitHub OAuth sign-in when both are set. Callback: `${BETTER_AUTH_URL}/api/auth/callback/github`. |
| `GITHUB_TOKEN` | No | Personal access token that raises GitHub API rate limits for repository stat refreshes. |
| `RESEND_API_KEY` | Prod | Sends password-reset emails via Resend. Without it, development logs reset links to the console. |
| `EMAIL_FROM` | No | Resend sender address. Default: `Monarch <noreply@localhost>`. Use a verified domain sender in production. |
| `ADMIN_EMAIL` | No | Newly created accounts with this email receive the admin role. |
| `GITHUB_SPONSORS_URL` | No | Adds a GitHub Sponsors link on `/support` and `/faq`. |
| `BUY_ME_A_COFFEE_URL` | No | Adds a Buy Me a Coffee link on `/support` and `/faq`. |
| `SUPPORT_EMAIL` | No | Enables the email contact channel on `/support` and `/faq`. |

## Scripts

| Command | Description |
| --- | --- |
| `bun run dev` | Start the Next.js dev server |
| `bun run build` | Production build |
| `bun run start` | Serve the production build |
| `bun run lint` | ESLint |
| `bun run typecheck` | Regenerate Next.js route types and run `tsc --noEmit` |
| `bun run test` | Run the Vitest suite (unit + PGlite integration tests) |
| `bun run db:generate` | Generate a Drizzle migration from schema changes |
| `bun run db:migrate` | Apply migrations to the configured database (Neon or local PGlite) |
| `bun run db:seed` | Idempotently seed roadmap, resource, and editorial content |
| `bun run db:setup` | `db:migrate` followed by `db:seed` |
| `bun run db:reset` | Truncate all application tables (run `db:setup` afterwards) |
| `bun run db:studio` | Open Drizzle Studio |

## Roadmaps and grouped tracks

Monarch ships seven roadmaps. On the homepage and `/roadmaps`, related paths are presented as four grouped/standalone cards. Each group has its own page at `/roadmaps/<group-slug>` where visitors choose a track; every track keeps its own modules, topics, URL, and progress record.

| Card | Slug | Tracks |
| --- | --- | --- |
| AI Engineer + Applied AI Engineer | `ai-engineering` | `ai-engineer`, `applied-ai-engineer` |
| Machine Learning + Deep Learning | `machine-learning` | `ml-engineer`, `deep-learning` |
| LLM Engineer (standalone) | `llm-engineer` | None |
| AI Agent Engineer + AI Infrastructure Engineer | `agents-and-infrastructure` | `ai-agent-engineer`, `ai-infrastructure-engineer` |

Group membership, order, and copy live in `src/config/roadmaps.ts`. `/roadmaps/[slug]` serves either a group selection page or a track roadmap page depending on the slug. Signed-in progress and “continue where you left off” are tracked per roadmap, so starting Applied AI Engineer does not mark AI Engineer as started.

## What's included

- **Learning roadmaps**: modules and topics spanning foundations through production, with prerequisites, resource links, and per-roadmap progress.
- **Library**: filterable resource index (format, category, difficulty, language, sorting) with featured collections, bookmarks, and private user collections with ownership checks.
- **GitHub & videos**: repository discovery with cached live stats and curated video guides.
- **Editorial**: field notes, comparisons, and student hub articles with reading-time metadata.
- **Accounts**: email/password and optional Google or GitHub sign-in, safe redirect handling, dashboard, public profiles, settings, and account recovery.
- **Search**: unified search across roadmaps, modules, topics, resources, and articles with per-user search history.
- **Community**: moderated FAQs and testimonials (submissions require review; no invented quotes or statistics).
- **Admin**: role-gated pages for resources, articles, FAQs, and testimonial/sponsor moderation.
- **Support**: `/support` and `/faq` render only configured support channels; no dead placeholder links.

## Data, seeding, and integrity

Seed content lives under `src/db/seed/` (`roadmaps/`, `resources/`, `categories.ts`, `articles.ts`, `faqs.ts`, `collections.ts`) and is validated before any write. Seeding is idempotent and also removes retired catalogue entries (the Data Science roadmap and its resource) from previously seeded databases.

The test suite includes static seed validation plus integration tests against an isolated PGlite instance covering migrations, seeding, roadmaps, grouped display order, search, bookmarks, collections ownership, and progress.

## Design system

Global tokens and component classes live in `src/app/globals.css`: a black/white editorial palette (`#a6a6a6` muted text), Lexend loaded through `next/font/google`, and Maple Mono loaded locally from `src/app/fonts/` (SIL Open Font License, see `MapleMono-OFL.txt`).

## Verification

```bash
bun run test
bun run typecheck
bun run lint
bun run build
```

`bun run typecheck` runs `next typegen` first so generated route types exist even in a clean checkout.
