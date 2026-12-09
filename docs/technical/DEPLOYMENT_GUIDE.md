# Deployment Guide

No deployment has been performed. Deployment needs explicit authorization.

## Environment variables
| Name | Scope | Purpose |
|---|---|---|
| NEXT_PUBLIC_SUPABASE_URL | public | Supabase project URL |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | public | Anon key (RLS protected) |
| OPENAI_API_KEY | server only | Coach and vision |
| OPENAI_MODEL | server | Model id, set deliberately |
| LOCAL_MODE | server | `1` enables local dev store, ignored in production |

## Steps
1. Create Supabase project, apply `supabase/migrations/*.sql`.
2. Run RLS isolation tests with two test users.
3. Set env vars in the host. Never commit them.
4. `npm ci && npm run typecheck && npm test && npm run build`.
5. Deploy, verify security headers, sign up flow, delete flow.
6. Configure monitoring, backups (Supabase point in time recovery per plan), alerting.

## Rollback
Redeploy previous build. Migrations are forward-only: write a compensating migration, never edit applied ones.
