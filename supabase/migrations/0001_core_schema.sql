-- AI Health Coach core schema. One shared schema for all 30 modules.
-- Canonical units: kg, cm, kcal, g, ml, minutes. Timestamps are UTC.
-- Every table has RLS enabled with owner-only policies.

create extension if not exists pgcrypto;

create type measurement_source as enum ('manual','device_estimate','ai_estimate','clinician','import');
create type meal_type as enum ('breakfast','lunch','dinner','snack','beverage');
create type sex_type as enum ('female','male','other','unspecified');
create type activity_level as enum ('sedentary','light','moderate','active','very_active');
create type report_period as enum ('daily','weekly','monthly');
create type condition_status as enum ('active','managed','resolved');

create or replace function set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- 1. Profile
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  date_of_birth date check (date_of_birth > date '1900-01-01' and date_of_birth < current_date),
  sex sex_type not null default 'unspecified',
  height_cm numeric(5,1) check (height_cm between 50 and 260),
  activity_level activity_level,
  goal text check (char_length(goal) <= 280),
  timezone text not null default 'UTC',
  unit_system text not null default 'metric' check (unit_system in ('metric','imperial')),
  calorie_target_kcal int check (calorie_target_kcal between 800 and 6000),
  water_target_ml int check (water_target_ml between 500 and 10000),
  steps_target int check (steps_target between 0 and 100000),
  sleep_target_min int check (sleep_target_min between 180 and 840),
  disclaimer_accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_updated before update on profiles for each row execute function set_updated_at();

-- 2-13. Body measurements (weight, composition, device estimates). BMI is derived, never stored.
create table body_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  measured_date date not null,
  measured_at timestamptz not null default now(),
  weight_kg numeric(5,1) check (weight_kg between 20 and 500),
  body_fat_pct numeric(4,1) check (body_fat_pct between 2 and 75),
  visceral_fat numeric(4,1) check (visceral_fat between 1 and 60),
  subcutaneous_fat_pct numeric(4,1) check (subcutaneous_fat_pct between 1 and 70),
  skeletal_muscle_pct numeric(4,1) check (skeletal_muscle_pct between 5 and 80),
  body_balance text check (char_length(body_balance) <= 120),
  total_body_water_pct numeric(4,1) check (total_body_water_pct between 20 and 80),
  body_protein_pct numeric(4,1) check (body_protein_pct between 2 and 40),
  bone_mass_kg numeric(3,1) check (bone_mass_kg between 0.5 and 8),
  metabolic_age int check (metabolic_age between 5 and 120),
  bmr_kcal int check (bmr_kcal between 500 and 5000),
  source measurement_source not null default 'manual',
  verified boolean not null default false,
  notes text check (char_length(notes) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, measured_date),
  check (weight_kg is not null or body_fat_pct is not null or visceral_fat is not null
         or skeletal_muscle_pct is not null or total_body_water_pct is not null
         or bone_mass_kg is not null or bmr_kcal is not null or metabolic_age is not null
         or subcutaneous_fat_pct is not null or body_protein_pct is not null or body_balance is not null)
);
create trigger body_updated before update on body_measurements for each row execute function set_updated_at();
create index body_user_date on body_measurements (user_id, measured_date desc);

-- 14-19. Nutrition
create table meal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  eaten_date date not null,
  eaten_at timestamptz not null default now(),
  meal_type meal_type not null,
  name text check (char_length(name) <= 120),
  notes text check (char_length(notes) <= 500),
  photo_path text,
  source measurement_source not null default 'manual',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger meals_updated before update on meal_entries for each row execute function set_updated_at();
create index meals_user_date on meal_entries (user_id, eaten_date desc);

create table meal_items (
  id uuid primary key default gen_random_uuid(),
  meal_id uuid not null references meal_entries(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  quantity numeric(8,2) check (quantity > 0),
  unit text check (char_length(unit) <= 20),
  kcal numeric(7,1) check (kcal between 0 and 10000),
  protein_g numeric(6,1) check (protein_g between 0 and 1000),
  carbs_g numeric(6,1) check (carbs_g between 0 and 1500),
  fat_g numeric(6,1) check (fat_g between 0 and 1000),
  fiber_g numeric(6,1) check (fiber_g between 0 and 500),
  source measurement_source not null default 'manual',
  verified boolean not null default false
);
create index items_meal on meal_items (meal_id);
create index items_user on meal_items (user_id);

-- 20. Water
create table water_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  logged_date date not null,
  logged_at timestamptz not null default now(),
  amount_ml int not null check (amount_ml between 1 and 5000)
);
create index water_user_date on water_logs (user_id, logged_date desc);

-- 21-22. Daily activity totals
create table activity_days (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_date date not null,
  steps int check (steps between 0 and 200000),
  calories_burned_kcal int check (calories_burned_kcal between 0 and 20000),
  source measurement_source not null default 'manual',
  updated_at timestamptz not null default now(),
  unique (user_id, activity_date),
  check (steps is not null or calories_burned_kcal is not null)
);
create trigger activity_updated before update on activity_days for each row execute function set_updated_at();

-- 23. Exercise sessions
create table exercise_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_date date not null,
  started_at timestamptz,
  exercise_type text not null check (char_length(exercise_type) between 1 and 60),
  duration_min int not null check (duration_min between 1 and 1440),
  intensity text check (intensity in ('low','moderate','high')),
  calories_burned_kcal int check (calories_burned_kcal between 0 and 10000),
  source measurement_source not null default 'manual',
  notes text check (char_length(notes) <= 500)
);
create index exercise_user_date on exercise_sessions (user_id, session_date desc);

-- 24. Sleep
create table sleep_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sleep_date date not null,
  bedtime timestamptz,
  wake_time timestamptz,
  duration_min int not null check (duration_min between 15 and 1200),
  quality int check (quality between 1 and 5),
  source measurement_source not null default 'manual',
  notes text check (char_length(notes) <= 500),
  unique (user_id, sleep_date)
);

-- 25-26. Medical history and medications
create table medical_conditions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  status condition_status not null default 'active',
  onset_date date,
  notes text check (char_length(notes) <= 1000),
  created_at timestamptz not null default now()
);
create table medications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  dose text check (char_length(dose) <= 60),
  frequency text check (char_length(frequency) <= 80),
  start_date date,
  end_date date,
  active boolean not null default true,
  notes text check (char_length(notes) <= 500),
  created_at timestamptz not null default now()
);

-- 27. Medical documents (metadata; file lives in private storage bucket)
create table medical_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  doc_type text not null check (doc_type in ('lab_report','imaging','prescription','discharge_summary','other')),
  doc_date date,
  storage_path text not null,
  mime_type text not null check (mime_type in ('application/pdf','image/jpeg','image/png')),
  size_bytes int not null check (size_bytes between 1 and 10485760),
  uploaded_at timestamptz not null default now()
);

-- 28-30. AI coach and reports
create table ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text,
  created_at timestamptz not null default now()
);
create table ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references ai_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null check (char_length(content) <= 8000),
  safety_level text check (safety_level in ('normal','caution','urgent','emergency')),
  cited_fields jsonb not null default '[]',
  data_gaps jsonb not null default '[]',
  provider text,
  created_at timestamptz not null default now()
);
create index ai_msgs_conv on ai_messages (conversation_id, created_at);

create table reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  period report_period not null,
  period_start date not null,
  period_end date not null,
  metrics jsonb not null,
  data_gaps jsonb not null default '[]',
  narrative text,
  provider text,
  created_at timestamptz not null default now(),
  unique (user_id, period, period_start)
);

-- Audit log: ids and event names only, no PHI payloads.
create table audit_log (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  event text not null,
  entity text,
  entity_id uuid,
  created_at timestamptz not null default now()
);

-- Row level security: owner only, with WITH CHECK to block ownership tampering.
do $$
declare t text;
begin
  foreach t in array array['body_measurements','meal_entries','meal_items','water_logs','activity_days',
    'exercise_sessions','sleep_logs','medical_conditions','medications','medical_documents',
    'ai_conversations','ai_messages','reports']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy %I on %I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t || '_owner', t);
  end loop;
end $$;

alter table profiles enable row level security;
create policy profiles_owner on profiles for all to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

alter table audit_log enable row level security;
create policy audit_read_own on audit_log for select to authenticated using (user_id = (select auth.uid()));
create policy audit_insert_own on audit_log for insert to authenticated with check (user_id = (select auth.uid()));
-- No update or delete policy: audit rows are immutable to users.

-- meal_items must belong to a meal owned by the same user
create or replace function check_meal_item_owner() returns trigger language plpgsql as $$
begin
  if not exists (select 1 from meal_entries m where m.id = new.meal_id and m.user_id = new.user_id) then
    raise exception 'meal_items.user_id must match meal owner';
  end if;
  return new;
end $$;
create trigger meal_items_owner before insert or update on meal_items for each row execute function check_meal_item_owner();

-- Private storage bucket for medical documents; first path segment must equal user id.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('medical-documents','medical-documents', false, 10485760, array['application/pdf','image/jpeg','image/png'])
on conflict (id) do nothing;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('meal-photos','meal-photos', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "docs owner all" on storage.objects for all to authenticated
  using (bucket_id in ('medical-documents','meal-photos') and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id in ('medical-documents','meal-photos') and (storage.foldername(name))[1] = (select auth.uid())::text);
