# Testing Guide

Commands: `npm run typecheck`, `npm test`, `npm run build`.

## Suites
- `tests/health/*`: calculators and validators against reference values.
- `tests/safety/*`: triage and output validator cases.
- `tests/ai/*`: context gate and prompt assembly, mock provider behavior.
- `tests/data/*`: local repository CRUD and isolation semantics.
- `tests/api/*`: route handlers with local adapter.

## Security checklist
- [ ] No secret in client bundle (grep build output for key names)
- [ ] All routes reject unauthenticated calls
- [ ] User A cannot read or write user B rows (RLS test, needs Postgres)
- [ ] Upload type and size limits enforced
- [ ] Security headers present
- [ ] Export and delete verified
- [ ] `npm audit` clean or triaged

## Manual honesty
Record what was actually run in `docs/management/MILESTONE_REPORT.md`.
