# CQA Test Strategy

Status: DRAFT v1 | Owner: CQA

## Pyramid
| Level | Tooling | Scope |
|---|---|---|
| Unit | Vitest | calculators, validators, safety rules, wellness score, prompt context gate |
| Integration | Vitest with local adapter | repositories, API route handlers |
| DB | SQL policy tests (planned, needs Postgres) | RLS isolation between two users |
| E2E | Playwright (browser preinstalled) | onboarding, logging flows, coach |
| Security | npm audit, header checks, IDOR tests | per CISO checklist |
| Performance | Lighthouse and API timing | dashboard load, coach latency |
| Mobile | Playwright mobile viewport | 375px layouts, touch targets |
| Regression | Full suite in CI on each PR | |

## Release readiness checklist
- [ ] Typecheck, unit, integration, build green
- [ ] Calculation validation against published reference values
- [ ] RLS isolation tests pass (requires Postgres)
- [ ] Safety eval set passes
- [ ] No secrets in client bundle
- [ ] Accessibility pass (contrast, labels, keyboard, reduced motion)
- [ ] Mobile pass
- [ ] Medical Officer and CISO sign-off recorded

## Honesty rule
Test status in the tracker reflects what was actually run. Anything not run is listed as NOT TESTED.
