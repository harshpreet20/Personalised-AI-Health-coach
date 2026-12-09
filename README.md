# AI Health Coach

Personal health tracking with a safety-first AI coach. Wellness guidance, not medical advice.
Status: first-pass build, NOT ready for real users. See `docs/management/EXECUTIVE_STATUS_REPORT.md`.

## Run locally (no credentials)
```bash
npm install
cp .env.example .env.local   # keep LOCAL_MODE=1
npm run dev                  # http://localhost:3000
```
Local mode stores one user's data in `.local-data/`, starts empty, and is refused in production.

## Connect Supabase
Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, apply `supabase/migrations/0001_core_schema.sql`. The Supabase path has not been tested against a live project yet.

## Commands
`npm run typecheck` · `npm test` · `npm run build`

## Documentation
`docs/executive` (strategy and frameworks), `docs/technical` (architecture, schema, API, AI, deployment, testing, ADRs), `docs/management` (plan, tracker, risks, reports).
