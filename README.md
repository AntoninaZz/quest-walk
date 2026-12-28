# QuestWalk

Create walking and riddle quests, share a link, and see who solves them fastest.
No app and no maps: players open the link on a phone, pick a nickname and type answers.

**Live demo:** https://quest-walk.zdanton02.workers.dev (sign up to create a quest; players need no account)

## Features

**For authors**

- Quests made of steps: **riddles** (the faster the answer, the more points) and **walking tasks** (find the answer on a building, a sign or a monument).
- Per step: several accepted answers (synonyms), typo tolerance, a photo, an optional time limit, attempt limit and penalty per wrong attempt, and up to 3 hints that unlock over time.
- Results: leaderboard with the top 3 highlighted, completion rate, average score and time, and per-step difficulty (mistakes, skips, hints used).
- Each quest gets its own accent color from a fixed palette.
- PDF download: an author version with answers and a player version without them.

**For players**

- No account needed: open the link, optionally pick a nickname, play.
- Answers are checked on the server, one step at a time. Answers, future steps and hint texts never reach the browser early; a hint is revealed only when the player chooses to take it.
- Only a device's first run counts for the leaderboard, so replays can't farm the top 3.

**Everywhere**

- English and Ukrainian, light and dark theme, mobile-first layout.
- Superadmin panel: data retention, quest limit per author, password resets.
- Daily cleanup of old plays and expired sessions, rate limiting, strict Content-Security-Policy.

## Stack

| Layer    | Choice                                                                                                     |
| -------- | ---------------------------------------------------------------------------------------------------------- |
| Frontend | Vue 3 (`<script setup>`), TypeScript, Vite, Pinia, TanStack Query, PrimeVue 4, Tailwind 4, vue-i18n, Luxon |
| API      | Hono on Cloudflare Workers, Zod validation                                                                 |
| Data     | PostgreSQL (Neon) through Cloudflare Hyperdrive, Drizzle ORM and SQL migrations                            |
| Files    | Supabase Storage through its S3 API (any S3-compatible bucket works)                                       |
| Shared   | `@quest/shared`: enums, Zod schemas, DTOs, answer matching, scoring, password policy                       |
| Quality  | ESLint (type-aware), Prettier, Vitest, Husky + lint-staged, GitHub Actions CI/CD                           |

## Architecture

```
Browser ──► Cloudflare Worker ──┬─► SPA (Workers Static Assets, CSP headers)
                                ├─► /api/* Hono ──► Hyperdrive ──► Neon Postgres
                                ├─► Rate Limiting binding (auth, answers, writes)
                                └─► S3 API ──► Supabase Storage (step photos)
            Cron Trigger (03:00 UTC) ──► cleanup of old plays and expired sessions
```

```
packages/shared   enums, zod schemas, DTOs, answer matching, scoring, password policy (+ tests)
apps/api          Hono worker: modules/<feature>/{routes, service, queries/*}, db/schema.ts, drizzle/ migrations
apps/web          Vue SPA: api/, pages/, components/<Feature>/, types/, stores/, composables/, i18n/
```

Design notes:

- **One contract.** Forms and the API validate with the same Zod schemas from `@quest/shared`, so client and server rules can't drift apart.
- **Server-authoritative play.** Elapsed time comes from the database clock and an expired step is closed on the next read. A play points to a step by id, so an author editing the quest never swaps a player's task. Answers, hints and step transitions are guarded by optimistic locks, so double taps and parallel tabs can't double-count.
- **Ownership in SQL.** Every author write is scoped to the author's quest; players are identified by an httpOnly device cookie and can only read their own plays.
- **Lean frontend.** Photos are downscaled to WebP/JPEG in the browser, and the worker checks file signature and size before storing them. PDFs are built in the browser with libraries loaded only on demand.
- **Scoped theming.** A quest's accent color applies only inside the quest's pages, by re-declaring PrimeVue's primary tokens on a container instead of changing the global theme.

## Run locally

Requirements: Node 22+, pnpm 10 (`corepack enable pnpm`), Docker.

```bash
pnpm install
docker compose up -d                                 # Postgres :5433, S3 mock :9090
cp apps/api/.dev.vars.example apps/api/.dev.vars
pnpm db:migrate
pnpm db:seed                                         # demo users and the quest /q/demo-walk
pnpm dev                                             # API :8787, web :5173
```

Open http://localhost:5173 and sign in as `author@quest.local` or `admin@quest.local` (superadmin), password `QuestDemo2026`.

To try it on a phone in the same Wi-Fi: run the web app with `pnpm --filter @quest/web dev -- --host`, set `STORAGE_PUBLIC_URL` in `apps/api/.dev.vars` to `http://<your-computer-ip>:9090/quest-images`, restart the API and open `http://<your-computer-ip>:5173`.

| Command                     | What it does                                   |
| --------------------------- | ---------------------------------------------- |
| `pnpm lint` / `pnpm format` | ESLint / Prettier for the whole repo           |
| `pnpm typecheck`            | `tsc` for shared and api, `vue-tsc` for web    |
| `pnpm test`                 | Vitest unit tests                              |
| `pnpm db:generate --name x` | New migration from `apps/api/src/db/schema.ts` |
| `pnpm db:promote <email>`   | Make an existing user a superadmin             |

## Deploy your own (free tiers)

You need accounts at **Cloudflare**, **Neon** and **Supabase**, and the repository on **GitHub**. No card is required.

1. **Neon:** create a project, then Connect → turn **Connection pooling off** → copy the connection string (host without `-pooler`, keep only `?sslmode=require`). This is `DATABASE_URL`.
2. **Supabase:** create a project, then Storage → a **public** bucket `quest-images` (1 MB limit, `image/webp, image/jpeg, image/png`). In Storage settings, enable the **S3 connection** and create an access key.
3. **Cloudflare:** from `apps/api`, run `npx wrangler login` and then `npx wrangler hyperdrive create quest-db --connection-string="<DATABASE_URL>" --caching-disabled`. Query caching must stay off, because play state needs fresh reads.
4. In `apps/api/wrangler.jsonc`, set `hyperdrive[0].id` and the `STORAGE_*` vars. Then run `npx wrangler secret put STORAGE_ACCESS_KEY_ID` and `npx wrangler secret put STORAGE_SECRET_ACCESS_KEY`.
5. **GitHub:** add the Actions secrets `CLOUDFLARE_API_TOKEN` (template "Edit Cloudflare Workers" plus Hyperdrive Edit), `CLOUDFLARE_ACCOUNT_ID` and `DATABASE_URL`. Every push to `main` then runs lint, typecheck, tests and the build, applies migrations and deploys.
6. Sign up in the app, then run `DATABASE_URL="<DATABASE_URL>" pnpm db:promote you@example.com` to become superadmin.
