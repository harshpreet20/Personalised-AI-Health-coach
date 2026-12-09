# Task Tracker

Statuses: NOT STARTED, IN PROGRESS, BLOCKED, UNDER REVIEW, TESTING, APPROVED, COMPLETED.
COMPLETED means verified against acceptance criteria. "Verified" column states exactly how.
Last updated: 2026-12-09

## Phase 1 Discovery and architecture
| ID | Task | Status | Verified by |
|---|---|---|---|
| T-001 | Repository audit | COMPLETED | Repo had 0 commits and 0 files |
| T-002 | Executive documents (12) | UNDER REVIEW | Written, not reviewed by humans |
| T-003 | Technical documents (8) | UNDER REVIEW | Written, kept in sync with code at this commit |
| T-004 | Database schema and RLS migration | UNDER REVIEW | SQL written, NOT executed on Postgres (R-07) |
| T-005 | Management documents | UNDER REVIEW | This file and siblings |

## Phase 2 UI/UX
| ID | Task | Status | Verified by |
|---|---|---|---|
| T-010 | Design system (tokens, light/dark, components) | TESTING | Rendered at 390px and 1280px light and dark, target-size audit, no overflow, 0 console errors. HIG reference files were not available (only SKILL.md), principles applied from it |
| T-011 | Navigation (mobile tab bar, desktop sidebar) | TESTING | Browser smoke test clicked tab nav |
| T-012 | Onboarding (profile, targets, disclaimer) | TESTING | Smoke test. No guided multi-step wizard, single profile screen |
| T-013 | Screens for all tracking modules | TESTING | Rendered and form-tested for body, nutrition, hydration, sleep, profile, coach, reports. Activity, medical, documents forms API-tested only |
| T-014 | Screen reader pass, real device pass, Safari and Firefox | NOT STARTED | |

## Phase 3 Backend
| ID | Task | Status | Verified by |
|---|---|---|---|
| T-020 | Repository interface, local adapter | TESTING | 8 unit tests, 8 API tests |
| T-021 | Supabase adapter | UNDER REVIEW | Typechecks only. Never run against a database (R-07) |
| T-022 | Auth (login, signup, proxy session refresh) | UNDER REVIEW | Typechecks, builds. Never exercised, needs Supabase |
| T-023 | All CRUD API routes (24) | TESTING | Built, curl and vitest verified in local mode |
| T-024 | File upload with magic-byte check | TESTING | Spoofed file rejected, valid accepted, download headers checked |
| T-025 | Export and delete | TESTING | Local adapter verified. Auth user removal is NOT implemented (needs admin API) |

## Phase 4 AI
| ID | Task | Status | Verified by |
|---|---|---|---|
| T-030 | Safety triage and output validator | TESTING | 34 unit cases. Rules are DRAFT, not clinician reviewed (R-02) |
| T-031 | Context gate and prompt policy | TESTING | Unit tests |
| T-032 | Coach pipeline with mock provider | TESTING | Unit, API and browser tests |
| T-033 | OpenAI provider | UNDER REVIEW | Written against REST API, never called (R-08) |
| T-034 | Daily, weekly, monthly reports | TESTING | Deterministic metrics verified. AI narrative only when real provider set |
| T-035 | Food photo recognition | NOT STARTED | Needs vision provider and key. Interface not yet built |
| T-036 | Nutrition text estimation | NOT STARTED | |
| T-037 | AI evaluation suite (tests/ai-evals) | NOT STARTED | Planned in CAIO strategy |

## Phase 5 Analytics
| ID | Task | Status | Verified by |
|---|---|---|---|
| T-040 | Trend charts (weight, BMI, calories, protein, steps, water, sleep) | TESTING | Rendered light and dark |
| T-041 | Wellness score | TESTING | 6 unit tests, design flaw found and fixed (partial-day scoring). Not clinically reviewed |
| T-042 | Dedicated body composition trend charts (fat, muscle, water) | NOT STARTED | Data is stored, charts not built |

## Phase 6 to 8
| ID | Task | Status | Verified by |
|---|---|---|---|
| T-050 | Security headers, same-origin check, rate limits, input limits | TESTING | Headers and 403 checked live |
| T-051 | RLS isolation tests with two users | BLOCKED | Needs a Postgres or Supabase instance |
| T-052 | Independent security review, penetration test | NOT STARTED | Needs a human |
| T-053 | CSP header | NOT STARTED | Needs tuning against Next inline scripts |
| T-054 | Rate limiter shared store | NOT STARTED | In-memory only, single instance |
| T-060 | Playwright e2e suite in CI | NOT STARTED | Smoke script exists only outside the repo |
| T-061 | CI workflow | UNDER REVIEW | Written, has not run on GitHub |
| T-062 | Deployment | BLOCKED | Needs explicit authorization |
| T-063 | Monitoring, error reporting, backups | NOT STARTED | Documented only |
| T-064 | Clinical review of safety rules, thresholds, disclaimers | BLOCKED | Needs qualified clinician |
| T-065 | Legal and privacy review | BLOCKED | Needs counsel |

## Blockers and dependencies
Supabase project, OpenAI key and model choice, clinician reviewer, legal review, deploy authorization.
