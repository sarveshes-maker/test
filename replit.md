# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Smart Farming Advisor app powered by AI (OpenAI/ICAR guidelines).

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
- **AI**: OpenAI (via Replit AI Integrations) — gpt-5.2 for farming recommendations
- **Frontend**: React + Vite + TailwindCSS + shadcn/ui + Wouter routing

## Artifacts

### farm-advisor (React + Vite, previewPath: /)
Main Smart Farming Advisor web app.
- Soil parameter input form (pH, N, P, K, moisture)
- GPS location auto-detection + weather fetch (Open-Meteo API + Nominatim geocoding)
- Language selector (English, Tamil, Hindi, Telugu, Kannada, Malayalam, Bengali, Marathi)
- Season, water availability, preferred crop inputs
- AI-powered recommendations: crop scores, fertilizer dosages, soil corrections, bilingual explanation
- ICAR guidelines followed for recommendations

### api-server (Express 5, previewPath: /api)
Backend API server.
- `GET /api/advisor/weather?lat=&lon=` — Fetches weather from Open-Meteo, location from Nominatim
- `POST /api/advisor/recommend` — AI farming recommendation using OpenAI gpt-5.2
- `GET /api/healthz` — Health check

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## AI Integration

Uses Replit AI Integrations (OpenAI) — no user API key needed.
- `AI_INTEGRATIONS_OPENAI_BASE_URL` and `AI_INTEGRATIONS_OPENAI_API_KEY` auto-set
- Model: gpt-5.2 with json_object response format
- System prompt follows ICAR agronomy rules strictly
- Returns JSON: { location_details, crops, fertilizer, soil_correction, explanation }

## External APIs Used

- **Open-Meteo** (free, no key): `https://api.open-meteo.com/v1/forecast` — temperature, humidity
- **Nominatim/OpenStreetMap** (free, no key): Reverse geocoding lat/lon to place name

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
