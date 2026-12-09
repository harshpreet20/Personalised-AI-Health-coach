# AI Workflows

## Coach chat
1. Authenticate, rate limit.
2. `triage(message)` returns level. EMERGENCY or URGENT returns fixed safe message, no model call.
3. `buildContext(userId)` reads profile, last 30 days of rows, conditions, medications.
4. `gateContext(context)` yields `present`, `missing`, `estimates` lists.
5. Prompt = system policy + gated context + question. Model must answer only from context and list gaps.
6. `validateOutput(reply)` blocks diagnosis phrases and medication change instructions, appends disclaimer. On failure returns a safe fallback.
7. Persist both messages with safety level, cited fields, gaps.

## Daily and periodic reports
Deterministic aggregates computed in code (`src/lib/health/aggregate.ts`). Narrative from provider receives only aggregates plus gap list. Stored in `reports`.

## Nutrition and food photo
Text or image yields candidate items with ranges and confidence. Result is a draft requiring user confirmation, stored as `ai_estimate`. Photo path is only the interface at this stage; vision call is implemented in the OpenAI adapter and not exercised without a key.

## Failure modes
Provider timeout (fallback message, no partial save), empty context (coach asks for data), injection in document text (documents are not passed to the model in this release).
