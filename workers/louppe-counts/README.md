# Louppe usage counts Worker

Louppe sends six optional counts, and only after the user chooses Share in the app. This Worker receives them at `https://louppe-counts.alex-markin.com` and adds one to a running total in Cloudflare D1.

## What is stored

One table, `counts`, with one row per event, channel, and cohort:

| Column | Values |
| --- | --- |
| `event` | `opted_in`: the user chose Share. `first_mark`: the first Yes or No mark. `second_day`: a later mark on another day within 30 days of the first. `first_finish`: the first job that finished cleanly. `first_camera`: the first photos opened from a camera or card. `first_photos`: the first opened from Apple Photos (Mac only). Each install sends each event at most once |
| `channel` | `store` (Mac App Store build) `direct` (GitHub and Homebrew build), or `ios` (iPhone and iPad) |
| `cohort` | UTC ISO week, such as `2026-W51`: the week it happened, except for `second_day`, which has the week of the first mark. `existing` for installs that used Louppe before the counting version |
| `n` | Running total |

The Worker stores nothing else. It doesn't write the IP address, headers, request time, or any device, file, or version data. Cloudflare sees the IP address in transit. The rate-limiting binding uses it as a key in Cloudflare's memory and doesn't store it. Workers Logs, invocation logs, traces, and Logpush are off in `wrangler.toml`.

## API

`POST /v1/count` with `Content-Type: application/json` and a body of at most 256 bytes:

```json
{"event": "first_mark", "channel": "store", "cohort": "2026-W51"}
```

The body needs exactly these three keys. `cohort` is `existing` or a week from `LAUNCH_WEEK` to the week after the current UTC week, which allows for a fast Mac clock. The answer is 204 when the count is stored and 400 for anything else in the body. A wrong method gets 405, more than 10 requests a minute from one IP get 429, and other paths get 404. Browsers can't send `application/json` cross-origin without a CORS preflight, and the Worker never answers one, so web pages can't post counts.

`GET /v1/counts` with `Authorization: Bearer <read token>` returns `{"read_at": "...", "counts": [{"event", "channel", "cohort", "n"}]}` for the private stats collector (`scripts/analytics/collect.mjs app-counts`). Without the token it returns 401.

## Deploy

Run from this folder with a Cloudflare account that has Workers, D1, and the `alex-markin.com` zone.

1. Create the database and copy its ID into `database_id` in `wrangler.toml`:
   `npx wrangler d1 create louppe-counts`
2. Apply the schema: `npx wrangler d1 execute louppe-counts --remote --file schema.sql`
3. Set `LAUNCH_WEEK` in `wrangler.toml` to the ISO week the counting app version ships, or earlier. Counts with an older cohort week get 400.
   A new event or channel needs new CHECK lists: SQLite can't alter them, so make a table from the new `schema.sql`, copy the rows, and rename it before deploying.
4. Deploy: `npx wrangler deploy`. This creates the custom domain `louppe-counts.alex-markin.com`.
5. Create the read token in the Keychain of the Mac that runs the stats collector, and give the Worker only its SHA-256, so the token never leaves that Mac:
   ```sh
   security add-generic-password -U -s louppe-counts -a read-token -w "$(openssl rand -hex 32)"
   security find-generic-password -s louppe-counts -a read-token -w | tr -d '\n' | shasum -a 256 | cut -d' ' -f1
   ```
   Put that digest in `READ_TOKEN_SHA256` under `[vars]` in `wrangler.toml` (it isn't secret) and deploy again.
6. Check that `node scripts/analytics/collect.mjs app-counts` from the repository root reports `ok`.
7. Check the dashboard: Workers & Pages → louppe-counts → Settings shows observability off and no Logpush job. The rate limit is the `LIMITER` binding (10 requests per 60 seconds per IP); no WAF rule is needed.
8. Smoke test right after the first deploy, before any app sends counts, then delete the row it made:
   `curl -i -X POST https://louppe-counts.alex-markin.com/v1/count -H 'Content-Type: application/json' -d '{"event":"first_mark","channel":"direct","cohort":"existing"}'` should answer 204, and
   `npx wrangler d1 execute louppe-counts --remote --command "DELETE FROM counts WHERE event = 'first_mark' AND channel = 'direct' AND cohort = 'existing'"` removes it.

## Test

`npm run test:counts` from the repository root tests the request handler with a fake D1 and rate limiter.
