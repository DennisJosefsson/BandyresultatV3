# Migration to Cloudflare Workers

Written 2026-12-27. Phases 1 to 5 are done: the live site has run on Workers since 2026-12-28. Since the same day, Cloudflare builds and releases every push to `main`. The cleanup in phase 6 remains. The old site is still running, so that it is possible to switch back, but `main` no longer builds for it.

## Goal

Run the site on Cloudflare Workers, deployed by a push to GitHub, so that changing packages needs no manual work on a server. PostgreSQL, the R2 images and Clerk stay where they are.

| Part | Before | After |
| --- | --- | --- |
| App | Node app on the web hotel, built with Nitro | Worker, built with `@cloudflare/vite-plugin` |
| Database | Aiven for PostgreSQL (Free plan), direct `pg` pool | Same Aiven database, through Hyperdrive |
| Team logos | R2 | Unchanged |
| Login | Clerk | Unchanged |
| Deploy | Scripts over SSH, `npm-shrinkwrap.json` | Workers Builds, from `main` |

Switching back stays possible until the cleanup in phase 6.

## Phase 0: Answers and accounts (Dennis)

- [x] **Where is the production database hosted?** Aiven. It stays there.
- [x] **Which Aiven plan is it on?** Free: 20 connections, 1 GB of RAM, 5 GB of storage, no SLA or support.
- [x] **How much storage is used?** 10.5% of 5 GB.
- [x] **Is the IP allowlist changed from the default?** No, it is open to all, so Hyperdrive can connect.
- [x] **Are the `bandyresultat.se` and `www` DNS records proxied?** Yes, and so is `dev.bandyresultat.se`, which has been used for staging.
- [x] **Is email for the domain on the web hotel?** Yes, but it is hardly used and can be shut down.
- [x] Upgrade to Workers Paid.

The web hotel is paid until about the end of July 2027. **The domain name is registered through it too**, so it must be moved or renewed before that account is closed, see phase 6.

## Phase 1: Prepare the code, still on Node

These changes work on the current host too, so they can be merged and released separately.

### 1.1 Wait for error logging

`errorMiddleware.ts` calls `logErrorToDatabase(error)` without `await` in four places. A Worker can be stopped as soon as the response is sent, so those log rows could be lost. Await the call, and catch failures inside `logErrorToDatabase` so that a failed log write never hides the original error.

`logError` is a server function and runs `errorMiddleware` itself, so a failed log write would be logged again without end. The middleware therefore writes through `insertError.ts` instead.

### 1.2 Fix "today"

- Eight dashboard components calculate `currDate` when the module loads: `EditGameDateForm`, `AddSingleGameForm`, `EditGameForm`, `GenerateSchedule`, `GamesListItem`, `MetadataForm`, `BulkGames` and `GamesList`. The value goes stale in a long-lived process, and the clock is not reliable during startup on Workers. Calculate it when it is used.
- Workers run in UTC. Add one shared helper that returns today's date in `Europe/Stockholm`. Use it in those components and in `getDashboardData.ts`, `getUnplayedGames.ts` and `getNewSeasonData.ts`.
- Add a unit test for a time just after midnight in Sweden, when the UTC date is still the day before.

### 1.3 Commit the default logos

`.gitignore` excludes `public/logos/teams`, which holds the four fallback logos used by `TeamLogo.tsx`. A build from GitHub would not include them. Remove the ignore rule and commit the files.

### 1.4 Limit the old site's connections

`pg` opens up to 10 connections per process by default. Set `max: 5` in `prodConfig` in `src/db/index.ts`, to leave room for Hyperdrive while both sites run. This must be live on the old site before phase 3. If the old host runs more than one Node process, the limit applies to each of them, so count them first.

**Done when:** `pnpm lint:types` and `pnpm test` pass, and the changes are live on the old site.

## Phase 2: Run on the Workers runtime locally

Work on a branch, `cloudflare-workers`. Nothing is deployed.

### 2.1 Packages and config

- Add `@cloudflare/vite-plugin` and `wrangler` as dev dependencies. Use version 1 of the plugin. Version 2 does not read `wrangler.jsonc`, but a new config format that is still in beta.
- `wrangler` needs Node 22.19 or later. `pnpm dev` and `pnpm build` have worked on 22.17, but the commands in phase 3 will not.
- In `vite.config.ts`, replace `nitro()` with `cloudflare({ viteEnvironment: { name: 'ssr' } })`, placed before `tanstackStart()`. Leave `vitest.config.ts` alone; it is separate and does not use Nitro.
- Add `wrangler.jsonc`:
  - `main`: `src/server.ts`
  - `compatibility_date`: the date of the work
  - `compatibility_flags`: `["nodejs_compat"]`
  - a `hyperdrive` binding named `HYPERDRIVE`
  - `observability` enabled and `upload_source_maps` on
  - `secrets.required`: only `CLERK_SECRET_KEY`, see 2.3
- Remove `nitro`, `srvx`, `dotenv` and the `start` script.

### 2.2 Database connection (the main change)

A Worker cannot reuse a database connection from an earlier request, so the single `Pool` in `src/db/index.ts` has to go.

Creating a new `db` for each request is not enough: 24 files call `.prepare()`, and many build their query from `db` when the file loads, before any request exists. Those queries keep the client they were created with.

Solution: keep one `db`, but give Drizzle a stand-in client that forwards to the current request's pool.

1. `src/server.ts` receives `env` in `fetch(request, env)`. It creates a small `Pool` (up to 5 connections) from `env.HYPERDRIVE.connectionString` and runs the request inside an `AsyncLocalStorage` holding that pool. The `FastResponse` override is removed.
2. `src/db/index.ts` passes Drizzle a `Proxy` that forwards `query`, `connect` and `end` to the pool in the `AsyncLocalStorage`.
3. In tests there is no Worker, so the proxy uses a pool built from `DB_TEST_URL`. In any other case without a request, it throws. It must never fall back to a real database.

Details that matter:

- **The proxy must pass `instanceof Pool`.** Drizzle uses that check to reserve one connection for a transaction. If it fails, `BEGIN` and the writes can land on different connections, with no error. 17 files use transactions.
- **Use a pool, not a single client, per request.** Server functions can run in parallel during a page load and must not end up inside each other's transactions.
- **Do not close the pool when `fetch` returns.** The page may still be streaming.

New tests:

- a transaction that fails halfway leaves nothing behind
- a transaction keeps its connection while other queries run
- a prepared query created at load time works in two separate request contexts
- two simultaneous request contexts use different pools
- a query with no request context, outside tests, throws

The files that import `@/db` should not need changes.

### 2.3 Environment variables

| Variable | Where it goes |
| --- | --- |
| `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME`, `PEM` | Removed from the app. Stored in Hyperdrive. |
| `DB_DEVELOPMENT_URL` | Local Hyperdrive connection string, set by `vite.config.ts`. Must be a local database. Still used by `drizzle.config.ts` |
| `DB_TEST_URL` | Unchanged |
| `CLERK_SECRET_KEY` | Worker secret |
| `VITE_*` | Build variables; they are compiled into the code |

- Cloudflare's tools read `.env.local`, which also contains production settings. `secrets.required` in `wrangler.jsonc` lets only the listed names through to the Worker. Tested with made-up values: the others were left out. No `.dev.vars` file is needed.
- `NODE_ENV` does not need to be set on the Worker. The database no longer depends on it, and the build fills it in where errors are logged.
- Update `serverEnv.ts`, `env.d.ts` and the dummy values in `vitest.config.ts` to match.

### 2.4 Check locally

- [x] `pnpm lint:types` and `pnpm test` pass.
- [x] `pnpm dev` works against the dev database: season tables, playoffs, marathon table, team page, team comparison, search and maps.
- [x] The same pages load again, five at a time, without connection errors.
- [x] Errors are saved in the `errors` table. `getRequestIP()` gave no address on Workers, so `insertError.ts` reads the `CF-Connecting-IP` header first.
- [x] A production build works, and the browser files contain no database code.
- [x] As admin: save a game, edit it, delete it and refresh the views. Done by Dennis.
- [x] The theme cookie works in the browser. Favourite teams and sort order use the same functions, but have not been tried.
- [x] The built app works in `pnpm serve`. Done by Dennis.

**Done when:** everything above passes. **If it fails:** the branch is dropped and nothing else is affected.

## Phase 3: Connect to Aiven

Dennis runs the commands that contain secrets, so that they stay out of chat and git.

### 3.1 Connection budget

| | Connections |
| --- | --- |
| Allowed on Aiven Free | 20 |
| Reserved by Aiven, up to | 6 |
| Old site (step 1.4) | 5 |
| Hyperdrive | 5 |
| Left for admin tools and spikes | 4 |

**The Hyperdrive limit must be set.** On Workers Paid the default is 60, three times what Aiven Free allows in total. 5 is the lowest value Hyperdrive accepts, and the limit is soft, so it can briefly go over. Close Drizzle Studio and similar tools when they are not in use.

**Stop the staging app for `dev.bandyresultat.se` on the web hotel first**, if it is running against Aiven. It would take up to 5 more connections, and there is no room for them.

Five connections are shared by all visitors. A connection is only held while a query or transaction runs. This turned out to be too few once visitors had moved to the Worker, so the limit was raised to 10, see phase 5.

### 3.2 Backup

Take a `pg_dump` before the Worker gets write access. Aiven Free only has a single backup for disaster recovery, with no way to restore to a chosen time. Dennis has a local cron job that takes a weekly backup. Keep it running after the migration: it connects straight to Aiven, so Hyperdrive does not affect it. It uses one of the spare connections in 3.1 while it runs. Because up to a week of results could be missing from the latest one, still take a fresh dump just before this phase.

### 3.3 Database user

The simplest start is the user the old site already has. A separate user is better, because its access can be revoked without touching the old site. It needs:

- `SELECT`, `INSERT`, `UPDATE` and `DELETE` on the tables, and `SELECT` on the views
- `USAGE` on the sequences
- `MAINTAIN` on the materialized views. This PostgreSQL 17 privilege allows refreshing them without owning them.

Aiven's documentation on creating users and granting roles has not been checked. Test all of this in the dev database first, including a refresh.

### 3.4 Certificate

Aiven signs the server certificate with a private CA for the project, so Hyperdrive needs that CA to verify the server.

1. In the Aiven console, open the service's Overview > Connection information > CA Certificate and download it.
2. Check that the file has exactly one `BEGIN CERTIFICATE`. During a CA rotation Aiven provides both the old and the new CA in one file, but Hyperdrive does not accept a bundle. In that case, wait for the rotation to finish or upload only the CA that signs the current server certificate.
3. Upload it and note the ID:

   ```bash
   npx wrangler cert upload certificate-authority --ca-cert ca.pem --name aiven-ca
   ```

4. Enable it. Wrangler has no command for this step:

   ```bash
   npx cf hyperdrive mtls bind --mtls-certificate-id <CA_ID> --enabled
   ```

**Remember later:** Aiven rotates the CA periodically. When it announces a rotation, the new CA must be uploaded and the Hyperdrive config updated, or the site can lose its database connection. Plan it as a separate step, since the two CAs cannot be uploaded together.

### 3.5 Hyperdrive config

Use the host and port of the service itself, not of an Aiven connection pool (PgBouncer). Hyperdrive already pools connections, and a second pooler only adds complexity.

Read the password into a variable first, so that it does not end up in the shell history:

```bash
read -rs DB_PASSWORD
```

```bash
npx wrangler hyperdrive create bandyresultat \
  --origin-host <AIVEN_HOST> --origin-port <AIVEN_PORT> \
  --database <DATABASE> --origin-user <USER> --origin-password "$DB_PASSWORD" \
  --ca-certificate-id <CA_ID> --sslmode verify-full \
  --origin-connection-limit 5 --caching-disabled
```

**Why caching starts disabled:** Hyperdrive caches reads for 60 seconds by default, and can serve them for another 15 while it refreshes. It does not clear them on writes, so a saved result could look as if it had not been saved.

### 3.6 Deploy

Steps 3.1 to 3.5 are done. The Hyperdrive ID is in `wrangler.jsonc`, along with a route for `dev.bandyresultat.se/*`. The `workers.dev` address and preview addresses are turned off.

1. Set the secret first, since the deploy requires it: `pnpm exec wrangler secret put CLERK_SECRET_KEY`. Use the same production key as the live site. This also creates the Worker.
2. `pnpm build`, then `pnpm exec wrangler deploy`.
3. Only if pages are slow: set `placement.host` in `wrangler.jsonc` to the Aiven host and port, so that the Worker runs near the database. This setting is experimental, and it puts the address of the database in a public repository.

**Done when:** one public page on the Worker shows data from Aiven, and the Aiven console shows a connection count within the budget.

## Phase 4: Test on a subdomain

Use `dev.bandyresultat.se`, the old staging address, rather than the `workers.dev` address. Its DNS record exists and is proxied, so a Worker route for `dev.bandyresultat.se/*` is enough. The 403 it gave before came from the web hotel, which the Worker replaces. Clerk's production keys are tied to the domain; subdomains are accepted by default, unless an allowlist is set in Clerk.

`src/server.ts` adds a `noindex` header on this address. The site there is still open to anyone who knows the address.

**This uses the live database.** Anything saved here changes the real site.

- [x] Compare the same pages on the old and new site: current season, a season with `mix`, one with parent series, one with `hasStatic`, and both men's and women's data. The visible text was identical on all 35 pages.
- [x] Compare response times. About the same as the old site, often slightly faster, so `placement` is not needed for now.
- [x] Log in.
- [x] Check that a signed-out visitor cannot reach the dashboard. They are sent to `/unauthorized`.
- [x] Save real results. A day's results and some series management were entered without problems.
- [x] Refresh the views. `pg_cron` does this inside the database, most of them every evening, so Hyperdrive's 60-second limit does not apply. The dashboard has no refresh button.
- [ ] Look in the Worker logs for errors, CPU time and memory (limit 128 MB).
- [ ] Check the number of connections in the Aiven console with both sites running, against the budget in 3.1.
- [ ] Open several heavy pages at once, and refresh the views while others load. Look for connection errors and long waits. Keep it to a handful of tabs, since the live site shares the database.

**Done when:** a few days have passed without unexplained errors.

## Phase 5: Switch the domain

Choose a day without matches.

`wrangler.jsonc` has routes for `bandyresultat.se/*` and `www.bandyresultat.se/*` next to the one for `dev`. The DNS records are proxied and stay unchanged.

- [x] Turn on Always Use HTTPS in Cloudflare. The web hotel redirected `http://` to `https://`, and the Worker does not.

Done on 2026-12-28:

- [x] Merge the pull request, build from `main` and deploy.
- [x] Compare the live site with copies of the old one, saved just before the switch. The visible text was identical on all 35 pages, and the median response time was 0.44 seconds, compared with 0.58 before.
- [x] Check that both `www` and the bare domain work. Neither redirects to the other, the same as before.
- [ ] Log in on the live site.
- [ ] Watch the error list and the Worker logs for a few days.

On 2026-12-29, visitors got "Timed out while waiting for an open slot in the pool": all 5 Hyperdrive connections were busy, with 48 requests waiting. It seemed to happen while `pg_cron` refreshed the views. A refresh without `concurrently` blocks everyone who reads the view, and the two heaviest views sometimes take several minutes on Aiven. Those slow runs also happened before the move, and their cause is not known. Changed the same day:

- [x] Raise Hyperdrive's connection limit from 5 to 10.
- [x] Use `concurrently` in all active refresh jobs.
- [x] Move the refreshes that are not needed the same evening to the night.
- [x] Lower `max` in `src/db/requestPool.ts` from 5 to 2 connections per request. A few errors remained on 2026-12-30, mostly in batches that looked like bots. Locally, no page used more than 3 connections before, and load times did not change, so expect a small effect.
- [ ] Check after the release that the errors stay rare and that "waiting clients" in Hyperdrive's metrics stays low.

Leave the old site running, so that it is possible to switch back.

**To switch back:** delete the two routes in the Cloudflare dashboard, and from `wrangler.jsonc` so that the next deploy does not add them again. Traffic then goes to the old site again. Both use the same database, so no results are lost. For a bad release later on, use `wrangler rollback`. It does not undo database changes.

Do not touch the `MX` or other mail records.

## Phase 6: Automatic deploys and cleanup

### Workers Builds

Connected on 2026-12-28. **Every push to `main` releases the live site.** The first build and deploy took 53 seconds, and all 35 compared pages were unchanged.

- [x] Pin pnpm with `packageManager` in `package.json`, and Node with `.nvmrc`. Otherwise the build uses Cloudflare's default versions. Update them together with the local versions.
- [x] Connect the GitHub repository to the Worker `bandyresultat`, with `main` as the production branch.
- [x] Leave builds for other branches off. A preview would use the live database. Tested by pushing a branch: no build started.
- [x] Build command: `pnpm test:unit && pnpm build`, which also lints and checks types. Deploy command: `pnpm exec wrangler deploy`.
- [x] Add these build variables, with the same values as in the local production build: `VITE_CLERK_PUBLISHABLE_KEY` (the production key, `pk_live_`), `VITE_SITE_DEV_HOST`, `VITE_SITE_PROD_URL` and `VITE_IMG_CDN`. The build does not fail if one is missing, but the site does.
- [x] Remove `npm-shrinkwrap.json`, so that `pnpm-lock.yaml` is the only lockfile. Cloudflare chooses the package manager from the lockfile and installs the packages before the build command.
- `CLERK_SECRET_KEY` is already stored on the Worker and is not needed in the build.
- The database tests need PostgreSQL and do not run in the build. Run `pnpm test` locally before merging. GitHub Actions is not needed, but could run them later.

### After two to four stable weeks

- Remove the old production deploy scripts from `package.json` and `.scripts/`. Also remove `utf-8-validate` if nothing needs it; the app does not import it. Check whether the `dev` scripts are still needed.
- Remove the rule about those scripts from `CLAUDE.md`, and the reference to this file.
- Remove the web hotel's address from Aiven's IP allowlist, if one is used.
- Before the web hotel account ends (about the end of July 2027), transfer the `bandyresultat.se` registration to another registrar. If the domain lapses, the site goes down whatever hosts it. The DNS stays at Cloudflare, so the name servers must remain the same.
- Save anything worth keeping from the mailboxes, then close the web hotel. The unused A or CNAME records can then be replaced by Custom Domains.
- Consider turning on Hyperdrive caching for public pages, with a second uncached binding for the dashboard.
- Delete this file.

## Main risks

| Risk | How it is handled |
| --- | --- |
| Transactions silently split across connections | The `instanceof Pool` requirement and rollback tests in 2.2 |
| Production settings loaded during local work | `secrets.required` in `wrangler.jsonc` lets only the listed names through; production settings removed from the app |
| Aiven runs out of connections | Connection budget in 3.1, check in phase 4. If it is not enough: turn on Hyperdrive caching for public pages, then consider a larger plan |
| Aiven powers off the Free service for inactivity | Aiven sends a notification first, and it can be started again in the console. Unlikely while the site has visitors, but make sure the emails are read |
| The 5 GB disk fills up | 10.5% used in December 2026. Check now and then |
| The domain registration ends with the web hotel account | Transfer it to another registrar first, see phase 6 |
| Aiven rotates its CA and Hyperdrive stops trusting it | Update the certificate when Aiven announces a rotation, see 3.4 |
| Clerk rejects the test address | Subdomain instead of `workers.dev` |
| Something fails after the switch | Delete the routes; the old site is still running |

## Sources

- [TanStack Start on Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/tanstack-start/)
- [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) and [pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- Hyperdrive: [limits](https://developers.cloudflare.com/hyperdrive/platform/limits/), [pricing](https://developers.cloudflare.com/hyperdrive/platform/pricing/), [caching](https://developers.cloudflare.com/hyperdrive/concepts/query-caching/), [certificates](https://developers.cloudflare.com/hyperdrive/configuration/tls-ssl-certificates-for-hyperdrive/), [local development](https://developers.cloudflare.com/hyperdrive/configuration/local-development/), [connection errors](https://developers.cloudflare.com/hyperdrive/observability/troubleshooting/)
- [Secrets](https://developers.cloudflare.com/workers/configuration/secrets/), [placement](https://developers.cloudflare.com/workers/configuration/placement/), [custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/), [rollbacks](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/)
- [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) and its [build image](https://developers.cloudflare.com/workers/ci-cd/builds/build-image/)
- Hyperdrive: [Wrangler commands](https://developers.cloudflare.com/hyperdrive/reference/wrangler-commands/), [connection pooling](https://developers.cloudflare.com/hyperdrive/concepts/connection-pooling/)
- Aiven: [connection limits](https://aiven.io/docs/products/postgresql/reference/pg-connection-limits), [IP allowlist](https://aiven.io/docs/platform/howto/restrict-access), [certificates](https://aiven.io/docs/platform/concepts/tls-ssl-certificates), [Free plan](https://aiven.io/docs/products/postgresql/concepts/pg-free-tier), [plan comparison](https://aiven.io/pricing?product=pg)
- Clerk: [production keys](https://clerk.com/docs/guides/development/troubleshooting/using-production-keys-in-development), [production deployment](https://clerk.com/docs/guides/development/deployment/production)
