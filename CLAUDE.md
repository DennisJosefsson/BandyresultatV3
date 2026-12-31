# BandyresultatV3

Version 3 of https://www.bandyresultat.se: game results, league tables and statistics from the Swedish bandy leagues, for men and women.

Stack: React 19 (with React Compiler), TanStack Start/Router/Query/Table/Form, Drizzle on PostgreSQL 17, Clerk auth, Tailwind 4, Base UI components. Runs on Cloudflare Workers, with Hyperdrive in front of the database, which is hosted at Aiven. What remains after the move there is in phase 6 of `CLOUDFLARE-MIGRATION.md`.

## Safety

- **Every push to `main` releases the live site**, including a merged pull request: Cloudflare builds and deploys it. Work on a branch, and never push to `main` or merge a pull request unless asked. The build runs the unit tests, lint and type check, but not the database tests, so run `pnpm test` first.
- `dev.bandyresultat.se` is the same Worker as the live site and uses the live database and logo bucket. It is not a place to try unreleased changes or save test data.
- Never run the `*PRODUCTION` package scripts or anything in `.scripts/`. They act on remote servers over SSH, and belong to the old site on the web hotel, which `main` no longer builds for.
- Never read `.env.local` or `.env.production.local`. `.env.local` holds secrets, including production settings. For variable names, use `src/lib/env/`.
- The app gets its database from the `HYPERDRIVE` binding. Locally, `vite.config.ts` points it to `DB_DEVELOPMENT_URL`, which must be a local database. Tests use `DB_TEST_URL`.
- Team logos are in an R2 bucket (`LOGOS`), served by cdn.bandyresultat.se, and resized with Cloudflare Images (`IMAGES`). Import both from `src/lib/bindings.ts`. Locally they are simulated, but logos are still shown from the live CDN, so a local upload does not appear on the site.
- `secrets.required` in `wrangler.jsonc` limits what the Worker is given from local env files. Do not remove it, as `.env.local` also holds production settings. Do not set `remote` on a binding or turn on `remoteBindings`: that connects local development to production.
- Never run `wrangler deploy`, or other `wrangler` commands that change something on Cloudflare, unless asked.
- Ask before running any `db:*` or `database:*` script, except `database:test`. `database:dev` takes down and recreates the dev container.

## Commands

Use pnpm. Its version is pinned in `package.json` and the Node version in `.nvmrc`; Cloudflare builds with the same ones.

- `pnpm dev`: dev server on port 3000
- `pnpm lint:types`: lint and type check. Run this after every change; it passes on a clean checkout.
- `pnpm exec oxfmt <files>`: format specific files

Do not run `pnpm check` or `pnpm format`. Most of the repo does not match the current oxfmt config, so they rewrite around 600 files. Keep formatting changes out of unrelated diffs.

## Tests

- `pnpm test:unit`: tests without a database (`*.test.ts`)
- `pnpm test:db`: tests against the test database (`*.db.test.ts`). Start it first with `pnpm database:test`; it can stay running, holds nothing of value and may be started without asking.
- `pnpm test`: both. Run it after changing code that has tests.

Tests sit next to the code they test, inside the `-functions` folders. Never put one directly in a route folder, where the router would treat it as a route. Shared helpers and view tests are in `tests/`.

- Call server functions through `callServerFn` (`tests/helpers/`). It supplies the Start request context and runs the real validator and middleware; `{ as: 'admin' }` signs in.
- Build data with the helpers in `tests/db/helpers.ts`, call `resetDb` before each test, and refresh the views with `refreshTableViews` before reading tables. Work out expected values by hand from the rules under Domain, not from what the code returns.
- `test.fails` marks a known bug. Change it to `test` when the bug is fixed.
- `tests/db/schema.sql` is a generated copy of the real schema, including the SQL of the views. When the schema or a view changes in production, update the dev database and run `pnpm database:schema`. Never edit the file.

## Code layout

- `src/routes/_layout/<section>/`: file-based routes. Folders prefixed with `-` (`-components`, `-functions`, `-hooks`) are not routes; keep code next to the section that uses it.
- `src/components/base/ui/`: shared UI primitives
- `src/lib/`: shared types, middleware, env, contexts, Drizzle helpers
- `src/db/schema.ts` and `src/db/views/`: tables and views
- `src/routeTree.gen.ts`: generated, never edit

## Conventions

- A Worker cannot reuse a connection from another request. `src/server.ts` gives each request its own pool, and `db` forwards to it. Import `db` as usual, but never run a query when a file loads. Preparing one there is fine.
- Data access goes through `createServerFn` with a Zod `.validator()`, `errorMiddleware`, and a `try`/`catch` that calls `catchError(error)`.
- Every server function that changes data must also use `authMiddleware`. The dashboard route's `beforeLoad` check protects the page, not the server function.
- Import Zod as `zd` from `@/lib/utils/zod`, which sets the Swedish locale.
- Import from `src` with `@/`. Write array types as `Array<T>`.
- All text shown to users is in Swedish. Code and commit messages are in English.

## Domain

- Men's and women's data share tables and are separated by a `women` boolean. It is also a URL search param; filter on it and keep it in links.
- A season spans two calendar years, and `intYear` is the later one: the women's first season, 1972/1973, is 1973.
- A `serie` is one group within a season, identified by its `group` code (`elitserien`, `AllsvNorr`, `Q1`). Display names are in `groupConstant` in `src/lib/utils/constants.ts`.
- Each game has one row in `games` and two in `teamgames`, one from each team's perspective. Any write to a game must keep all three in sync.
- A win gives 2 points and a draw 1. Some series also have bonus points.
- League tables come from materialized views, so new results do not show until the views are refreshed. `pg_cron` does this inside the production database, some views in the evening and the rest at night or weekly. The jobs are not in the repo. They must use `concurrently`, or pages that read the view have to wait. The dashboard has no refresh button: `refreshMaterializedViews.ts` is only used by a test.
- The views are declared with `.existing()`: their SQL lives in the database. `tests/db/schema.sql` has a copy to read. Changing the TypeScript declaration or the copy does not change the view.

### Levels

`series.level` is the display order of series within a season; lower comes first. Use it for new sorting. The `sortOrder` array in `constants.ts` is the older approach and is still used in some places.

- 100s: playoffs, in the order final, bronze, semifinals, quarterfinals, round of 16
- 200s: regular series in the highest division; 300s: second highest, and so on
- x50: qualification to that division (250 to the highest, 350 to the second highest). Small steps separate stages: 250 is the final qualification series, 251 pre-qualification.

`playoffseries` are groups from some 1960s seasons that had no ordinary playoffs. Each group had a league table and its winner went to the final. They have the same level as the semifinals.

### Parent and child series

Some series do not start from zero but build on games from earlier series in the same season. The earlier serie is the parent, the new one the child. Example: the top halves of series A and B form a new serie where A teams only play B teams, and their earlier games within A and B still count.

- `allParentGames` on the child decides which parent games count in its league table. If true, all of them, including those against teams that are not in the child serie. If false, only those between teams in the child serie.
- Parent games count in the child's table but are never shown in its games list. `mix` is the exception.
- Relations are stored in the `parentchildseries` table, and the child has `hasParent` set. Do not use `series.parentSerieId`: it appears abandoned, and only unused code reads it.

### Mix games

In a few 1980s seasons, teams in geographically divided series also played teams from the other serie. Example: North and South had 8 teams each. Every team played 14 games within its own serie and 8 against the other, 22 in total.

- The games between the two series are stored in a separate serie with the group code `mix`. North and South have `hasMix` set and the `mix` serie as their parent.
- Mix games count in the tables of both series and are shown in both games lists. The 1985 North serie shows all games between North teams plus all North against South games.
- Never show `mix` as a serie or league table of its own. If it is rendered, something is wrong.

### Static tables

`hasStatic` means the final table is known and stored in `tables`, but the serie's games are not in the database, or only a few of them are.

- Totals can still be used for statistics, such as the number of goals in a serie or season, or a team's overall record. Take them from `tables`, and do not also count any individual games from the same serie.
- Anything that needs individual games is unavailable: home and away tables, table development, streaks, biggest wins and most other statistics.
