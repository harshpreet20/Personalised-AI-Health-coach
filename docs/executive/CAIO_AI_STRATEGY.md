# CAIO AI Strategy

Status: DRAFT v1 | Owner: CAIO

## Architecture
```
User question
  -> Safety pre-filter (deterministic)  -- EMERGENCY/URGENT short circuit
  -> Context builder (reads only the user's own rows)
  -> Context gate (what is present, missing, estimate vs verified)
  -> Prompt assembly (system policy + context + question)
  -> LLM provider (OpenAI or mock, behind interface)
  -> Output validator (blocked phrases, required disclaimer, no med changes)
  -> Response with cited fields and listed data gaps
```

## Principles
1. Retrieval, not memory: conversation memory is built from stored approved records and prior messages the user can see and delete.
2. Missing data is stated, never filled. The context gate produces an explicit "unavailable" list that the prompt must honor.
3. Deterministic where possible: BMI, BMR, calorie totals, wellness score and trends are computed in code, the model explains them.
4. Structured outputs for nutrition analysis and reports, validated with Zod.
5. Confidence handling: food photo estimates return a range and confidence, user confirms before saving.

## Capabilities
| Capability | Approach |
|---|---|
| Coach chat | Grounded chat with context gate |
| Nutrition intelligence | Text or photo to candidate items with kcal and macro ranges, user confirmation required |
| Food photo recognition | Vision model, estimates labeled `ai_estimate`, never auto-saved as verified |
| Daily analysis | Deterministic aggregates plus LLM narrative |
| Weekly and monthly reports | Aggregates stored, narrative generated, gaps listed |
| Medical context awareness | Conditions and medications included in context, trigger CAUTION behavior |

## Evaluation framework
Test sets under `tests/ai-evals` (planned): grounded-answer checks, missing-data refusal, medication-instruction refusal, emergency routing, prompt-injection from document text, numeric consistency with the deterministic calculators. Metrics: pass rate per category, citation coverage. Run on every prompt change.

## Provider status
No API key available. `MockCoachProvider` is deterministic and clearly labeled in the UI as mock output. `OpenAICoachProvider` is implemented against the same interface and activates when `OPENAI_API_KEY` is set. It has not been exercised against the live API in this build.
