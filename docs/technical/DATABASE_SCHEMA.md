# Database Schema

Source of truth: `supabase/migrations/0001_core_schema.sql`. Status: written, NOT YET APPLIED to any Postgres instance (no credentials). SQL syntax is unverified by a live database; see risk R-07.

## Tables
profiles, body_measurements, meal_entries, meal_items, water_logs, activity_days, exercise_sessions, sleep_logs, medical_conditions, medications, medical_documents, ai_conversations, ai_messages, reports, audit_log.

## Design rules
- All user rows carry `user_id` referencing `auth.users` with `on delete cascade` so account deletion removes everything.
- RLS: `for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())`.
- `audit_log` is insert and select only for the owner. No update or delete policy.
- `meal_items` trigger enforces the item owner equals the meal owner.
- Source and verification: `source` enum and `verified` boolean on estimate-prone tables.
- One body measurement per user per day, one sleep log per day, one activity row per day.
- Derived values (BMI, daily totals, wellness score) are not stored.
- Storage: private buckets `medical-documents` and `meal-photos`, path prefix must be the user id.

## Open items
Run the migration against a Supabase project and execute RLS isolation tests with two users before any beta.
