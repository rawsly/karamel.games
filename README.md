# karamel.games

A cozy browser arcade for delightfully unserious games, supervised by Karamel.
The first playable game is The Password Game: satisfy thirty increasingly
silly rules across three Karamel-hosted difficulty tiers to earn approval.

The site also includes Karamel's Cloud Atlas, a bilingual interactive learning
lab that compares ten foundational AWS and Google Cloud service families with a
toggleable architecture, practical differences, billing drivers, and official
documentation links. Learning links are temporarily hidden, and direct URLs remain available.

## Toolchain

- React 19 and Vite 8 with strict TypeScript
- Tailwind CSS 4
- React Router
- Vitest and Testing Library
- Playwright
- ESLint and Prettier
- GitHub Actions CI

Node and pnpm are pinned in `.nvmrc` and `package.json`.

## Local setup

```sh
nvm use
corepack enable
pnpm install
pnpm dev
```

Copy `.env.example` to `.env.local` only when you want to override local
logging. `VITE_LOG_LEVEL` accepts `debug`, `info`, `warn`, `error`, or `silent`.
Development defaults to `debug`; production defaults to `silent` unless a level
is explicitly configured.

## Commands

| Command               | Purpose                                   |
| --------------------- | ----------------------------------------- |
| `pnpm dev`            | Start the local Vite server               |
| `pnpm build`          | Type-check and create a production build  |
| `pnpm typecheck`      | Run strict TypeScript checks              |
| `pnpm lint`           | Run ESLint with zero warnings allowed     |
| `pnpm format`         | Format the workspace                      |
| `pnpm format:check`   | Verify formatting                         |
| `pnpm test`           | Run Vitest once                           |
| `pnpm test:watch`     | Run Vitest in watch mode                  |
| `pnpm test:coverage`  | Generate unit/integration coverage        |
| `pnpm test:e2e`       | Run the Chromium browser journey          |
| `pnpm test:container` | Build and smoke-test the production image |

Install the local Playwright browser once with:

```sh
pnpm exec playwright install chromium
```

## Development approach

Work in vertical red-green-refactor cycles: add one behavior test, implement the
minimum behavior that passes it, then refactor while green. Tests exercise
public interfaces and observable browser behavior rather than implementation
details.

See `CONTEXT.md` for project vocabulary and architectural decisions.

## Production deployment

Production targets `https://karamel.games` on an Ubuntu Amazon Lightsail
instance. The app container serves the built application on a loopback-only
port; the host's existing Caddy instance reverse-proxies it and manages HTTPS.
Every push to `main` automatically deploys through GitHub Actions after the
deployment workflow's CI checks pass. Manual deployment remains available for
retries. Both paths use the protected `production` environment.

Follow the complete [Lightsail and GoDaddy deployment runbook](docs/deployment.md)
before running the production workflow for the first time.

## Deferred infrastructure

The current slice has no persistence. If a feature needs a database, the
project will use PostgreSQL with Docker Compose for local development and test
support. Dark mode and database containers are intentionally deferred.

## Seasonal homepage and Tombala

See [Tombala](docs/features/tombala.md) for rules and multiplayer controls. Set `newYearTheme` in `src/ui/newYear.ts` to false to restore the regular homepage, header and footer. Light snowfall respects reduced motion. The full-screen radio uses its own layout.

## Game concepts

Explore [Who Am I?](docs/ideas/who-am-i.md) and the [holiday arcade backlog](docs/ideas/holiday-arcade.md).
