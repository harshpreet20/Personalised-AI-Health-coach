# System Architecture

Status: APPROVED v1

```
Browser (React, Tailwind)
   |  fetch /api/*  (cookies)
Next.js route handlers  -- Zod validate -- auth -- repository -- Postgres (RLS)
   |                                           \-- Storage (private buckets)
   \-- coach service -> safety pre-filter -> context gate -> provider (OpenAI | mock) -> output validator
```

## Layers (dependency direction is downward only)
1. `src/app` : routes, layouts, route handlers. Thin.
2. `src/components` : UI. `ui/` primitives, `modules/` one folder per feature module.
3. `src/lib/services` : use cases (coach, reports, dashboard).
4. `src/lib/data` : `Repository` interface, Supabase adapter, local dev adapter.
5. `src/lib/health` : pure calculators, validators, wellness score. No I/O.
6. `src/lib/safety` : pure deterministic triage and output validation.
7. `src/lib/ai` : provider interface, mock and OpenAI adapters, prompt builder, context gate.

## Module map (30 requirements to code)
| Module group | UI | API | Table |
|---|---|---|---|
| Profile | components/modules/profile | /api/profile | profiles |
| Body (2-13) | modules/body | /api/body | body_measurements |
| Nutrition (14-19) | modules/nutrition | /api/meals | meal_entries, meal_items |
| Water (20) | modules/hydration | /api/water | water_logs |
| Activity (21-23) | modules/activity | /api/activity, /api/exercise | activity_days, exercise_sessions |
| Sleep (24) | modules/sleep | /api/sleep | sleep_logs |
| Medical (25-26) | modules/medical | /api/conditions, /api/medications | medical_conditions, medications |
| Documents (27) | modules/documents | /api/documents | medical_documents + storage |
| Coach (28) | modules/coach | /api/coach | ai_conversations, ai_messages |
| Reports (29-30) | modules/reports | /api/reports | reports |

## Runtime modes
- `supabase`: when `NEXT_PUBLIC_SUPABASE_URL` and anon key are set. Auth via Supabase, data via RLS client.
- `local`: development only (refused when `NODE_ENV=production`). Single user, file backed JSON store under `.local-data`, starts empty. UI shows a persistent "Local development mode" banner. No seeded health data.

## Cross cutting
- Errors: typed `AppError`, generic message to client, detail to server log without PHI.
- Rate limiting: in-memory limiter per user for coach and uploads (replace with shared store in multi-instance deployment).
- Observability: structured logs, error reporting hook documented in DEPLOYMENT_GUIDE.

## Scalability notes
Reads are indexed by (user_id, date). Dashboard aggregates over at most 90 days per request. Complexity per request is O(n) in rows for the window. Report narratives are cached in `reports`.
