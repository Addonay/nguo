# Nguo

A **pnpm + Turborepo** monorepo for the **nguo®** fashion storefront and operator dashboard, powered by **Convex** (local or cloud), **Better Auth** (email & password, no GitHub OAuth), **Effect v4**, and **SvelteKit**.

## Workspace Layout

- `apps/store` (`@nguo/store`) — SvelteKit storefront on `http://localhost:5173`
- `apps/dashboard` (`@nguo/dashboard`) — Standalone SvelteKit studio dashboard on `http://localhost:5174`
- `packages/backend` (`@nguo/backend`) — Convex schema, functions, HTTP router, and `@convex-dev/better-auth`
- `packages/catalog` (`@nguo/catalog`) — Shared catalog data, formatting, and Effect v4 (`effect@4.2.1`) typed schemas and pipelines
- `packages/ui` (`@nguo/ui`) — Shared shadcn-svelte design tokens and OpenCode-inspired button component

## Commands

```bash
pnpm install
pnpm dev       # Starts local Convex + Better Auth (3210/3211), Store (5173), and Dashboard (5174)
pnpm check     # Typechecks all packages and SvelteKit apps via Turborepo
pnpm build     # Builds all packages and apps via Turborepo
```

### Local Studio Demo Account

`pnpm dev` bootstraps local anonymous Convex, sets `BETTER_AUTH_SECRET`, seeds demo inventory and orders, and creates a default studio operator account:

- **Email:** `studio@nguo.ke`
- **Password:** `nguo-studio-2026`
- **Studio invite code (for new operator sign-ups):** `NGUO-STUDIO`

## Visual references

Original Dribbble inspirations and comparisons are preserved in `.inspo/`.
Set `NGUO_DEVTOOLS=1` to enable the Svelte Vite devtools overlay.
