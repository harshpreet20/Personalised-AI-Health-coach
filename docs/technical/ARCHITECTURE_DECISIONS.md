# Architecture Decision Log

| ID | Decision | Status | Rationale | Tradeoff |
|---|---|---|---|---|
| ADR-001 | Next.js App Router, TypeScript strict | Accepted | Server side keys, one deployable | Framework coupling |
| ADR-002 | Supabase Postgres, Auth, Storage with RLS | Accepted | Authorization enforced in the database | Vendor dependency, RLS needs tests |
| ADR-003 | AI behind provider interface with mock | Accepted | Develop without keys, swap vendors | Mock may drift from real behavior |
| ADR-004 | Canonical metric storage | Accepted | Avoid conversion bugs | Display conversion needed |
| ADR-005 | Source and verified on measurements | Accepted | Device estimates are not clinical | Slightly heavier forms |
| ADR-006 | Context gate before every AI call | Accepted | Prevents advice from missing data | More refusals, intentional |
| ADR-007 | Deterministic safety layer around LLM | Accepted | Emergency routing cannot depend on a model | Keyword rules have false negatives, needs clinical tuning |
| ADR-008 | Local dev adapter, non-production, empty start | Accepted | Verify end to end without credentials, no fabricated data | Extra adapter to maintain |
| ADR-009 | Derived metrics computed not stored | Accepted | Single source of truth | Recompute cost, negligible |
| ADR-010 | Wellness score is deterministic and shows inputs | Accepted | Explainable, no AI opacity | Simple model, needs clinical review before marketing |
| ADR-011 | Tailwind v4 CSS variable tokens, system font stack | Accepted | Light and dark, HIG alignment | |
| ADR-012 | No PHI in logs | Accepted | Privacy | Harder debugging, use ids |
