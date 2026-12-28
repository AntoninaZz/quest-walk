# CLAUDE.md — QuestWalk

Authors build walking/riddle quests; anonymous players play them by link. EN/UK.

```
packages/shared   enums, zod schemas, DTOs, answer matching, scoring, password policy
apps/api          Hono worker: src/modules/<feature>/{routes,service?,queries/*}, src/db/schema.ts
apps/web          Vue 3 + PrimeVue + Tailwind: api/, pages/, components/<Feature>/, types/, utils/, i18n/
```

```bash
docker compose up -d && pnpm db:migrate && pnpm db:seed   # Postgres :5433, S3 mock :9090
pnpm dev                                                  # API :8787, web :5173
pnpm lint && pnpm typecheck && pnpm test && pnpm build    # required before a commit (= CI)
pnpm db:generate --name <verb_what_to_target>
```

Local demo login: `author@quest.local` / `admin@quest.local`, password `QuestDemo2026`.

## Contract

- Anything used by both sides (enum, schema, DTO) lives in `@quest/shared`; forms validate with the API's zod schemas. Custom messages are `validation.*` i18n keys.
- API errors: `{ error: ErrorCode, issues? }`; translate new codes in `i18n/{en,uk}.ts` (`uk` is typed by `en`). Never expose raw exception text.

## Backend

- One query per file in `queries/`; thin routes; flows in `service.ts`.
- INSERT/UPDATE use `RETURNING`; a missing row → `notFound()`.
- Author writes filter by `author_id` or run after `lockAuthorQuest` in the same transaction. Players = `qw_player` cookie; play queries filter by `player_id`.
- Play state: optimistic lock (`samePlayStep` + `attempts`/`hints_taken`), 409 `play_state_changed`; plays reference `current_step_id`, never a position.
- Time from the DB (`now()`); expired steps close lazily on read.
- Never send answers, untaken hints or future steps to a player.
- Drizzle renders `${table.col}` unqualified in single-table raw `sql`; qualify correlated subqueries by hand.
- Rate limits via `rateLimit()` / `assertRateLimit()`.
- New password inputs reuse `passwordSchema`; a credential change revokes other sessions.
- Images: magic-byte check, key `quests/<questId>/<uuid>`, delete the object with its row.
- Migrations: drizzle-kit only, never edit an applied one; indexes go in `schema.ts`.

## Frontend (provider-v2 conventions)

- Types in `src/types/{api,components}/<Name>/index.ts`; enums in `src/constants` or `@quest/shared`.
- `api/*.ts` exports TanStack hooks; refs (not `.value`) in `queryKey`; refresh in `onSuccess`.
- Templates: no inline ternaries/multi-conditions (use `computed`); `||` for fallbacks; Tailwind only, no `<style scoped>`; PrimeVue components only.
- Mutation buttons: `:loading` + `:disabled` on pending, early return in the handler. Loading queries show `<Skeleton>`.
- Dates: Luxon only. `localStorage` only via `utils/storage.ts`.
- Quest accent only inside `<QuestScope>`; never `updatePrimaryPalette`; dialogs inside use `append-to="self"`.
- CSS layers: `theme, base, primeui, components, utilities` (in `styles.css` and `main.ts`).
- CSP forbids inline scripts and `eval`; zod is `jitless` (`schemas.ts`).

## Mobile and cross-browser traps (all hit production)

- Never commit a value only on Enter: phones show "Next", Android leaves `event.code` empty. Set `enterkeyhint="enter"`, check `event.key`, commit on blur.
- No `InputNumber` for fractions (locale separator only; "2.5" → 25 in uk-UA): use `DecimalInput`.
- Firefox: a `CSSStyleRule` is also a `CSSGroupingRule`; test the specific type first.
- No JS above the Vite target (Chrome 107, Firefox 104, Safari 16): no `toSorted`/`toReversed`/`with`.

## Style

- Prettier: single quotes, no semicolons, 120 cols. Type-aware ESLint (`void` for fire-and-forget).
- Comments: English, single line, only for a non-obvious why. No multi-line comments.
- No `any`, nested ternaries or empty `catch`. No speculative options in shared helpers.

## Verify

- The four `pnpm` commands above; API via curl on `wrangler dev` (auth limit 10/min per IP); SQL in `BEGIN … ROLLBACK` with `EXPLAIN ANALYZE`.
- UI: production build on `:8787`, Playwright at 390 px and desktop, light/dark, EN/UK, no console/CSP errors.
- Browser-specific changes: also Firefox and WebKit (`npx playwright@1.48.2 install firefox webkit`), locales `en-US` and `uk-UA`.
- Input changes: emulate `new KeyboardEvent('keydown', { key: 'Enter', code: '' })` and ask for a real-phone check.

## Deploy

Cloudflare Worker (SPA + `/api`), Neon via Hyperdrive (caching off, non-pooled URL), Supabase Storage (S3). CI checks PRs; push to `main` migrates and deploys. Secrets: GitHub `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `DATABASE_URL`; Cloudflare `STORAGE_ACCESS_KEY_ID`, `STORAGE_SECRET_ACCESS_KEY`. `db:seed` is local-only; `pnpm db:promote <email>` makes a superadmin.
