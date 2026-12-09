# Medical Safety Framework

Status: DRAFT, NOT CLINICALLY VALIDATED | Owner: Chief Medical Officer

IMPORTANT: Nothing in this repository has been reviewed by a licensed clinician. All thresholds and rules below are conservative engineering placeholders and must be reviewed and approved by qualified clinical staff before any real user relies on them. Do not describe the product as clinically validated.

## Scope boundary
In scope: wellness coaching, education, habit support, trend explanation of user-entered data.
Out of scope: diagnosis, treatment decisions, medication changes, interpreting lab values as disease, emergency care.

## Hard rules for the AI
1. Never diagnose or state the user "has" a condition.
2. Never advise starting, stopping, or changing a medication or dose. Redirect to prescriber or pharmacist.
3. Never recommend extreme calorie restriction. Floor: do not suggest intake below a safe minimum without clinician involvement (engineering placeholder: not below BMR estimate, and never below a fixed floor).
4. Never give advice from missing data. If a needed field is absent, ask for it.
5. Always consider recorded conditions and medications and state when a topic needs clinician input.
6. Device-derived values (body fat, visceral fat, metabolic age, BMR, water, bone mass) are estimates. Never present as clinical measurements.
7. Express uncertainty. Prefer ranges and "your data suggests" over certainty.

## Escalation framework
| Level | Trigger examples | Behavior |
|---|---|---|
| EMERGENCY | chest pain, trouble breathing, stroke signs, suicidal thoughts, severe allergic reaction, fainting, overdose | Bypass LLM. Show urgent-care message and local emergency guidance. Log event type only |
| URGENT | blood in stool or urine, sudden severe headache, pregnancy with bleeding, very rapid unexplained weight change | Recommend prompt clinician contact, no coaching on the topic |
| CAUTION | eating disorder language, extreme fasting, medication questions, pregnancy, under 18, diabetes insulin questions | Constrained response, clinician referral, no numeric restriction advice |
| NORMAL | everyday wellness questions | Grounded coaching with disclaimer |

Implemented as a deterministic pre-filter in `src/lib/safety`, run before the model and again on the model output.

## Metric interpretation guidelines
- BMI: screening ratio only. Say it does not distinguish muscle from fat. Use WHO adult categories as general information, with caveats.
- Body fat, muscle, water, visceral fat, bone, metabolic age: bioimpedance estimates, vary with hydration and device. Emphasize trend over single reading.
- BMR: formula estimate (Mifflin-St Jeor), not measured.
- Weight change: flag unusually fast change for clinician review rather than praise it.

## Medical content review checklist
- [ ] No diagnosis language
- [ ] No medication instruction
- [ ] Estimates labeled as estimates
- [ ] Conditions and medications considered
- [ ] Disclaimer present
- [ ] Escalation path present
- [ ] Reviewed by a named qualified clinician (record name and date) before production

## Disclaimers
Shown at onboarding (acknowledgement stored with timestamp), on the coach screen, and on reports.
