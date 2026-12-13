# Waqt API

Read-only JSON API for the Waqt app. It serves FAQs, stories, religious stories and templates, each translated per language and selected through the `Accept-Language` header, plus a config endpoint that reports which of those sections have content for a given language.

## Architecture

```mermaid
flowchart LR
    app[Waqt app] -->|Accept-Language| worker[Hono Worker waqt-api]
    worker --> d1[(D1 waqt-db via Drizzle)]
    worker -->|MEDIA_BASE_URL + path| cdn[R2 haccoo-waqt on cdn.haccoo.dev]
    worker --> docs["OpenAPI and Scalar docs"]
```

A Hono Worker with `@hono/zod-openapi`, so the routes, validation and the OpenAPI document come from the same Zod schemas. Each resource has its translations in D1 and is selected by `Accept-Language`; lists fall back to English when a language has no items.

- The database stores only media object paths; the API prefixes `MEDIA_BASE_URL` (a `wrangler.jsonc` var), so moving the media is one variable. Values that already start with `http` are returned unchanged.

## Getting started

Requires Docker only.

```sh
docker compose run --rm dev bunx wrangler d1 migrations apply DB --local
docker compose up --watch
```

The first command creates the local D1 database in `.wrangler/` from the Drizzle migrations in `drizzle/`; run it again after adding a migration. The second installs the dependencies inside the container and starts `wrangler dev` on http://localhost:8787 against that local database; saving a file reloads the Worker, and changing `package.json` or `bun.lock` restarts the container. The first run also installs the lefthook hooks, which run ESLint and Prettier on the staged files before each commit and `typecheck` before each push, in the container; if the hooks are missing, write them with `docker compose run --rm dev bunx lefthook install`. Run the full checks by hand with:

```sh
docker compose run --rm dev bun run verify
```

Drizzle migrations live in `drizzle/`; apply them to the local database with the first command above. Content changes go straight to D1 with `docker compose run --rm dev bunx wrangler d1 execute waqt-db --remote`.

### Environment

Local development needs no secrets. Commands that reach the Cloudflare account (remote D1, deploy) read a token from an optional `.env`:

| Variable               | Purpose                                                      | Example     |
| ---------------------- | ------------------------------------------------------------ | ----------- |
| `CLOUDFLARE_API_TOKEN` | API token for `wrangler` commands against the remote account | `change-me` |

## Usage

- `GET /` health check
- `GET /faqs`
- `GET /stories` (paginated with `pageIndex` and `pageSize`)
- `GET /religious-stories` and `GET /religious-stories/{id}`
- `GET /templates`
- `GET /config`
- `GET /openapi.json` and `GET /docs` (Scalar UI)

Responses carry `requestedLanguage` and `returnedLanguage`. When the requested language has no items, lists and `GET /religious-stories/{id}` serve the English translation and `returnedLanguage` says `en`; `GET /config` never falls back.

## Deployment

The Worker runs in the HACCOO Cloudflare account on `waqt-api.haccoo.dev/*`, bound to the D1 database `waqt-db` as `DB`. GET responses of the content routes are cached at the edge for five minutes per URL and language through the Cache API, so content changes in D1 show up within that time. A push to `main` that passes CI and changes `src`, `drizzle`, `wrangler.jsonc`, `package.json`, `bun.lock` or `bunfig.toml` applies the D1 migrations and deploys it through the `cloudflare` action of [deploy-actions](https://github.com/Jubstaaa/deploy-actions); other pushes deploy nothing, and running the CI workflow by hand always deploys. A failed deploy opens a `deploy-failure` issue. Unhandled errors go to GlitchTip through `@sentry/cloudflare` with the privacy options set in `src/index.ts` (no cookies, headers, bodies, query strings, user data or breadcrumbs) once the `SENTRY_DSN` Worker secret is set (`bunx wrangler secret put SENTRY_DSN`); without it nothing is sent. `rollback.yml` serves a previous version. As a fallback, run `docker compose run --rm dev bunx wrangler deploy` with `CLOUDFLARE_API_TOKEN` in `.env`.

## License

[MIT](LICENSE)
