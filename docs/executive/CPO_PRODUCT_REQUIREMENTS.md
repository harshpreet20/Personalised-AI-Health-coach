# CPO Product Requirements

Status: UNDER REVIEW | Owner: CPO

## Personas
1. **Maya, 34, desk worker**: owns a smart scale, wants trends without spreadsheets. Needs fast daily entry (under 30 seconds).
2. **Rahul, 47, managing hypertension**: logs medication and meals, needs the coach to respect his condition and not overreach.
3. **Sam, 29, training for a race**: cares about activity, sleep, recovery, protein.

## Core journeys
1. Onboarding: account, profile (DOB, sex, height, goal), units, consent and disclaimer acknowledgement, optional conditions and medications.
2. Daily log: weigh in, meals, water, steps, sleep in one flow, each also reachable alone.
3. Review: dashboard shows today, 7-day trends, wellness score with its inputs visible.
4. Ask coach: question answered from the user's own records, with cited data and stated gaps.
5. Reports: daily analysis, weekly and monthly report generated on demand.
6. Records: add conditions, medications, upload reports.
7. Control: export and delete all data.

## Modules (all 30) and acceptance criteria
Each module has: its own route, its own component set, writes to the shared schema, shows source of each value, supports empty, loading, error states.

| # | Module | Route | Key acceptance criteria |
|---|---|---|---|
| 1 | Health profile | /profile | Validates ranges; height and DOB required before derived metrics |
| 2 | Daily weight | /body | One primary weight per day, edit and delete, kg and lb display |
| 3 | BMI | /body | Computed, never typed; hidden if height or weight missing |
| 4-13 | Visceral fat, subcutaneous fat, body fat %, skeletal muscle, body balance, total body water, protein %, bone mass, metabolic age, BMR | /body | Optional fields per entry, each labeled device estimate unless user marks verified; no value invented |
| 14-17 | Breakfast, lunch, dinner, snacks and beverages | /nutrition | Entries by meal type with items, quantity, kcal, macros; photo optional |
| 18-19 | Calories and macros | /nutrition | Daily totals computed from items; targets from profile |
| 20 | Water | /hydration | Quick add, daily total, target |
| 21-23 | Steps, calories burned, exercise | /activity | Daily steps, calories burned (source labeled), sessions with type and duration |
| 24 | Sleep | /sleep | Bedtime, wake time, duration computed, quality 1 to 5 |
| 25 | Medical history | /medical | Conditions with status, onset, notes |
| 26 | Medications | /medical | Name, dose, schedule, active flag |
| 27 | Report uploads | /documents | Private storage, type and size limits, owner-only access |
| 28 | AI coach | /coach | Context gate, safety layer, disclaimers, cites data |
| 29 | Daily analysis | /reports | Based only on that day's logged data |
| 30 | Weekly and monthly reports | /reports | Aggregated from stored data, gaps listed |

## Prioritization (MoSCoW)
- Must: profile, body, nutrition, hydration, activity, sleep, medical records, coach with safety layer, dashboard, auth, export and delete.
- Should: reports, wellness score, document uploads, photo food recognition.
- Could: device sync, reminders, social features.
- Won't (this release): diagnosis, clinician portal, payments.

## UX requirements
Apple-HIG-derived principles: clarity, deference to content, depth. Minimum 44pt touch targets, system font stack, dynamic type via rem, light and dark mode with semantic tokens, contrast of at least 4.5:1 for body text, never color alone for status, reduced motion respected, mobile bottom tab bar and desktop sidebar, sentence case copy.
