# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Artifacts

### Root & Ratio — Expo Mobile App (`artifacts/root-and-ratio/`)
A healthy food ordering app for millet-based South Indian meals.

**Features:**
- Home screen with branding, hero image, meal schedule, WhatsApp & call buttons
- Weekly menu (Monday–Saturday) with Breakfast/Lunch/Dinner meals per day
- Cart with add/remove/quantity controls, floating cart badge
- Checkout with customer details, delivery/pickup selection
- Order confirmation with WhatsApp follow-up
- Local persistence via AsyncStorage (orders + cart)

**Data:**
- Menu data in `data/menu.ts` (all 18 meals across 6 days)
- Cart state in `context/CartContext.tsx` (AsyncStorage backed)

**Dependencies added:**
- `@expo-google-fonts/nunito` — Nunito font family
- `@react-native-async-storage/async-storage` — local storage

**Colors (earthy greens + amber):**
- Primary: `#4a7c59` (forest green)
- Accent: `#d4882a` (warm amber)
- Breakfast: `#e8a838`, Lunch: `#4a7c59`, Dinner: `#6b4c82`

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
