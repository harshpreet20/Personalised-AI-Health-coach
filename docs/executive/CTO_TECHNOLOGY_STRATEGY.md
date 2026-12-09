# CTO Technology Strategy

Status: APPROVED (architecture v1) | Owner: CTO

## Principles
1. One data architecture shared by all 30 modules. Modules are separate UI and service components, never separate schemas.
2. Security by default: row level security on every table, secrets server only.
3. Pure, tested domain logic (calculations, safety rules) separated from I/O.
4. Incremental delivery. Nothing is COMPLETED without passing its acceptance criteria.
5. Provider abstraction for anything external (AI, storage, auth) so missing credentials never block development.

## Stack
| Layer | Choice | Rationale | Alternative considered |
|---|---|---|---|
| Web | Next.js (App Router), React, TypeScript strict | SSR, route handlers keep keys server side | Remix: smaller ecosystem for this team |
| Styling | Tailwind CSS v4 with design tokens | Fast, consistent, dark mode via CSS variables | CSS modules: slower to keep consistent |
| Data | Supabase PostgreSQL | RLS, auth, storage in one managed service | Self-hosted Postgres: more ops cost |
| Auth | Supabase Auth | Integrated with RLS via auth.uid() | Auth.js: extra glue |
| AI | OpenAI API behind a provider interface | Vision plus text, structured outputs | Swappable via interface |
| Charts | Recharts | React native, adequate for time series | visx: more work |
| Validation | Zod | One schema for client, API, and DB mapping | |
| Tests | Vitest (unit), Playwright (e2e, later) | | |
| CI/CD | GitHub Actions: typecheck, test, build | | |

## Engineering standards
- TypeScript strict, no `any` without a comment.
- Domain code in `src/lib/health` has no framework or network imports and 100 percent of formulas have tests.
- API route handlers validate input with Zod, authenticate, then authorize via RLS-backed client. Service role key is never used in request paths.
- No PHI in logs. Log ids and event names only.
- Units stored canonical metric (kg, cm, kcal, ml). Convert at the edge.
- Migrations are forward-only SQL files in `supabase/migrations`.

## Release gates
Typecheck, tests, build all green. Security checklist items for the change closed. Medical Officer approval for any health-content change. CTO approval recorded in the task tracker.

## Technical risks
See risk register. Key: RLS misconfiguration (mitigate with automated policy tests), AI hallucination (context gate plus output validation), cost runaway (per-user quotas, caching).
