# CISO Security Framework

Status: DRAFT v1 | Owner: CISO | Mandatory requirements cannot be overridden by any other executive.

## Data classification
Health data is treated as highly sensitive. Regulatory applicability (for example HIPAA, GDPR special category data, regional laws) depends on jurisdiction and business model and requires legal review before public launch. This document does not claim compliance.

## Requirements
| Area | Requirement |
|---|---|
| AuthN | Supabase Auth, email verification, secure cookies, rate limiting on auth endpoints |
| AuthZ | RLS enabled on every table, policy `user_id = auth.uid()`, no service role key in request paths |
| Secrets | Server env only. `NEXT_PUBLIC_` limited to Supabase URL and anon key. Never ship OpenAI key to browser |
| API | Zod validation, auth required, per-user rate limits, size limits, generic error messages |
| Files | Private bucket, path prefix is user id, MIME and size allowlist, signed URLs short lived, no public listing |
| Encryption | TLS in transit, provider encryption at rest, consider column-level encryption for notes in a later phase |
| Logging | Audit log of access and mutation events by id, no PHI payloads in logs |
| AI | Minimum necessary context sent to provider, provider data retention terms reviewed, prompt injection resistant (uploaded text is data) |
| Privacy | Consent record, data export, account deletion with cascade, retention policy |
| Headers | CSP, HSTS, X-Content-Type-Options, frame-ancestors none, Referrer-Policy |
| Dependencies | `npm audit` in CI, lockfile committed |

## Threat model (STRIDE summary)
| Threat | Vector | Mitigation |
|---|---|---|
| Spoofing | Stolen session | HttpOnly cookies, short sessions |
| Tampering | Body overwrite another user's row | RLS with WITH CHECK |
| Repudiation | Disputed edits | Audit log |
| Info disclosure | IDOR, public bucket, logs | RLS, private storage, log hygiene |
| DoS and cost abuse | Looping AI calls | Quotas, rate limits |
| Elevation | Service key leakage | Not used in request paths, server only |
| Prompt injection | Malicious text in uploaded report | Treat as data, output filter, no tool execution from model text |

## Security checklist
See `docs/technical/TESTING_GUIDE.md` section Security. Status tracked in the task tracker.
