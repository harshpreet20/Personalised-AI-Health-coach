# CDO Data Governance

Status: DRAFT v1 | Owner: CDO

## Principles
1. Source attribution on every measurement: `manual`, `device_estimate`, `ai_estimate`, `clinician`, `import`.
2. A `verified` flag distinguishes user-confirmed values.
3. Canonical units: kg, cm, kcal, g, ml, minutes. Display conversion only.
4. Derived values (BMI, BMR, totals, sleep duration) are computed, not stored as user input, except snapshots in reports.
5. History is append-friendly. Edits keep `updated_at`; deletes are real deletes honoring user rights, audited by id.
6. One schema, 30 modules. See `docs/technical/DATABASE_SCHEMA.md`.

## Validation ranges (hard bounds reject, soft bounds warn)
| Field | Hard | Soft warning |
|---|---|---|
| weight_kg | 20 to 500 | outside 35 to 250 |
| height_cm | 50 to 260 | outside 120 to 220 |
| body_fat_pct | 2 to 75 | outside 5 to 60 |
| visceral_fat | 1 to 60 | above 30 |
| water_ml per entry | 1 to 5000 | |
| sleep minutes | 15 to 1200 | |
| steps per day | 0 to 200000 | |

Hard bounds catch typos. Soft bounds ask for confirmation. Bounds are engineering placeholders pending Medical Officer review.

## Retention
Active account data kept until user deletes. Account deletion cascades all rows and files. Audit log retains event ids for a bounded period (policy to be set with legal).

## Quality controls
Zod validation at the API, CHECK constraints in SQL, unique constraint of one primary body measurement per user per day, timestamps in UTC with user timezone stored in profile for day bucketing.

## Reporting architecture
Aggregation in SQL views or TypeScript pure functions over typed rows, same functions feed charts, reports and the coach so numbers always agree.
