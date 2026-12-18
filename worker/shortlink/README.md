# Short link Worker (worktoolkit.app/go/…)

Free Cloudflare Worker + KV store behind the `/shorten/` page. GitHub Pages keeps serving the site; Cloudflare only handles `/go/*` and `/api/*`.

## One-time setup
1. Put the `worktoolkit.app` DNS on Cloudflare (free plan) and keep the records proxied (orange cloud), pointing at GitHub Pages.
2. `cd worker/shortlink && npm i -g wrangler && wrangler login`
3. `wrangler kv namespace create LINKS` and paste the printed `id` into `wrangler.toml`.
4. `wrangler deploy`
5. Open https://worktoolkit.app/shorten/ and make a link.

## API
- `POST /api/shorten` `{"url": "...", "alias": "optional"}` returns `{"short": "https://worktoolkit.app/go/abc123"}`
- `GET /go/<code>` redirects (302) and counts the click
- `GET /api/stats/<code>` returns `{url, created, clicks}`

## Notes
- Free plan limits: 100k requests/day, 1k KV writes/day (each new link is 1 write, each click is 1 write). Fine for starting out; upgrade or move counts to Durable Objects if it grows.
- Click counts are approximate (KV is not atomic).
- Anyone can create links, so watch for abuse. If it appears, add Cloudflare Turnstile or a rate-limit rule on `/api/shorten`.
