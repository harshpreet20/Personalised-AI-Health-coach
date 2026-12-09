# Risk Register

| ID | Risk | Likelihood | Impact | Owner | Mitigation | Status |
|---|---|---|---|---|---|---|
| R-01 | AI gives unsafe health advice | Medium | Critical | Medical Officer, CAIO | Triage, context gate, output validator, clinical review before beta | Open |
| R-02 | Safety rules not clinician reviewed | High | Critical | Medical Officer | All rules marked DRAFT, block production use | Open, needs human |
| R-03 | Health data regulation unaddressed | Medium | High | CEO, CISO | Legal review before public launch | Open, needs human |
| R-04 | RLS misconfiguration leaks data | Low | Critical | CISO | Owner-only policies, isolation tests with Postgres | Open |
| R-05 | AI cost exceeds revenue per user | Medium | High | CFO | Quotas, caching, measure in beta | Open |
| R-06 | Device estimates mistaken for clinical data | Medium | High | CPO | Source labels in UI and prompts | Mitigated in design |
| R-07 | SQL migration unverified against live Postgres | High | Medium | CDO | Apply to a Supabase branch, run tests | Open |
| R-08 | OpenAI adapter untested against live API | High | Medium | CAIO | Test with key in staging | Open |
| R-09 | Local dev store used in production | Low | High | CTO | Hard refuse when NODE_ENV=production | Mitigated, tested |
| R-10 | Simulated executive review is not independent | Certain | Medium | CHRO | Disclosed, human sign-offs required | Accepted |
| R-11 | Keyword triage misses unsafe phrasing | High | High | Medical Officer, CAIO | Treat as a floor, eval suite with clinician-written cases, model-side policy | Open |
| R-12 | New major versions (Next 16, TS 7, React 19.3) cause ecosystem friction | Medium | Low | CTO | Lockfile committed, bundled docs read, CI | Open |
| R-13 | Account deletion leaves the auth identity | Medium | Medium | CISO | Add server-only admin job with confirmation flow | Open |
| R-14 | No CSP header | Medium | Medium | CISO | Add nonce-based CSP and test | Open |
