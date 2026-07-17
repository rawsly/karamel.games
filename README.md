# rawsly.fun

A cozy browser arcade for delightfully unserious games, supervised by Karamel.
The first vertical slice contains the homepage and a teaser for The Password
Game.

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

| Command              | Purpose                                  |
| -------------------- | ---------------------------------------- |
| `pnpm dev`           | Start the local Vite server              |
| `pnpm build`         | Type-check and create a production build |
| `pnpm typecheck`     | Run strict TypeScript checks             |
| `pnpm lint`          | Run ESLint with zero warnings allowed    |
| `pnpm format`        | Format the workspace                     |
| `pnpm format:check`  | Verify formatting                        |
| `pnpm test`          | Run Vitest once                          |
| `pnpm test:watch`    | Run Vitest in watch mode                 |
| `pnpm test:coverage` | Generate unit/integration coverage       |
| `pnpm test:e2e`      | Run the Chromium browser journey         |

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

## Deferred infrastructure

The current slice has no persistence. If a feature needs a database, the
project will use PostgreSQL with Docker Compose for local development and test
support. Deployment, dark mode, and database containers are intentionally
deferred.
