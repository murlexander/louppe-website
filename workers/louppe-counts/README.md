# Louppe usage counts Worker

Louppe sends three optional counts, and only after the user chooses Share in the app. This Worker receives them at `https://louppe-counts.alex-markin.com` and adds one to a running total in Cloudflare D1.

## What is stored

One table, `counts`, with one row per event, channel, and cohort:

| Column | Values |
| --- | --- |
| `event` | `opted_in`: the user chose Share. `first_mark`: the first Yes or No mark. `second_day`: a later mark on another day within 30 days of the first. Each install sends each event at most once |
| `channel` | `store` (Mac App Store build) or `direct` (GitHub and Homebrew build) |
| `cohort` | UTC ISO week, such as `2026-W51`: the week of the opt-in for `opted_in`, of the first mark for the other two. `existing` for installs that used Louppe before the counting version |
| `n` | Running total |

The Worker stores nothing else. It doesn't write the IP address, headers, request time, or any device, file, or version data. Cloudflare sees the IP address in transit. The rate-limiting binding uses it as a key in Cloudflare's memory and doesn't store it. Workers Logs, invocation logs, traces, and Logpush are off in `wrangler.toml`.

## API

`POST /v1/count` with `Content-Type: application/json` and a body of at most 256 bytes:

```json
{"event": "first_mark", "channel": "store", "cohort": "2026-W51"}
```

The body needs exactly these three keys. `cohort` is `existing` or a week from `LAUNCH_WEEK` to the week after the current UTC week, which allows for a fast Mac clock. The answer is 204 when the count is stored and 400 for anything else in the body. A wrong method gets 405, more than 10 requests a minute from one IP get 429, and other paths get 404. Browsers can't send `application/json` cross-origin without a CORS preflight, and the Worker never answers one, so web pages can't post counts.

`GET /v1/counts` with `Authorization: Bearer <READ_TOKEN>` returns `{"read_at": "...", "counts": [{"event", "channel", "cohort", "n"}]}` for the private stats collector (`scripts/analytics/collect.mjs app-counts`). Without the token it returns 401.

## Deploy

Run from this folder with a Cloudflare account that has Workers, D1, and the `alex-markin.com` zone.

1. Create the database and copy its ID into `database_id` in `wrangler.toml`:
   `npx wrangler d1 create louppe-counts`
2. Apply the schema: `npx wrangler d1 execute louppe-counts --remote --file schema.sql`
3. Set `LAUNCH_WEEK` in `wrangler.toml` to the ISO week the counting app version ships, or earlier. Counts with an older cohort week get 400.
4. Deploy: `npx wrangler deploy`. This creates the custom domain `louppe-counts.alex-markin.com`.
5. Create the read token, store it in the Keychain of the Mac that runs the stats collector, then pipe it from the Keychain to the Worker. The token never appears in a command line or shell history:
   ```sh
   openssl rand -hex 32                                              # prints a new token
   security add-generic-password -U -s louppe-counts -a read-token -w  # enter it at both prompts
   security find-generic-password -s louppe-counts -a read-token -w | npx wrangler secret put READ_TOKEN
   ```
6. Check that `node scripts/analytics/collect.mjs app-counts` from the repository root reports `ok`.
7. Check the dashboard: Workers & Pages → louppe-counts → Settings shows observability off and no Logpush job. The rate limit is the `LIMITER` binding (10 requests per 60 seconds per IP); no WAF rule is needed.
8. Smoke test right after the first deploy, before any app sends counts, then delete the row it made:
   `curl -i -X POST https://louppe-counts.alex-markin.com/v1/count -H 'Content-Type: application/json' -d '{"event":"first_mark","channel":"direct","cohort":"existing"}'` should answer 204, and
   `npx wrangler d1 execute louppe-counts --remote --command "DELETE FROM counts WHERE event = 'first_mark' AND channel = 'direct' AND cohort = 'existing'"` removes it.

## Test

`npm run test:counts` from the repository root tests the request handler with a fake D1 and rate limiter.
