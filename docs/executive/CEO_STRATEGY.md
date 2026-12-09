# CEO Strategy

Status: UNDER REVIEW | Owner: CEO | Last updated: 2026-12-09

## Mission
Help individuals understand their own health data and make safer, more consistent daily decisions, by turning scattered measurements into one longitudinal record with grounded coaching.

## Positioning
A personal health coach, not a medical device and not a diagnostic service. The product is a wellness and self-tracking platform with an AI coach that explains the user's own verified data. Positioning statement: "Your measurements, your history, explained clearly, with honest limits."

Differentiators (must be true to be claimed):
1. One record for body composition, nutrition, activity, sleep, medical history, medications and reports.
2. Every number carries its source and whether it is a device estimate or user-verified.
3. The coach refuses to speculate when data is missing, and says so.

## Target audience
- Phase 1 (individual): adults 25 to 55 who already own a smart scale or wearable and track weight, meals or sleep in 2 or more disconnected apps.
- Phase 2 (multi-user commercial): households, coaches and clinics, only after clinical governance and compliance review.

## Business model (hypothesis, unvalidated)
Freemium subscription. Free: manual logging and trends. Paid: AI coach, reports, document analysis, longer history. Pricing is a CFO deliverable and must be validated against measured AI cost per active user.

## Strategic objectives (12 months)
| Objective | Measure | Gate |
|---|---|---|
| Safe core product | Zero unresolved Sev1 safety or security findings | Medical Officer and CISO sign-off |
| Habit formation | Day-30 retention, weekly active logging days | Measured, not assumed |
| Sustainable unit economics | AI + infra cost per active user vs ARPU | CFO model with verified pricing |
| Trust | Share of coach answers citing user data fields | CAIO evaluation suite |

## Roadmap
- M1 Foundation: architecture, data model, design system, core logging.
- M2 Intelligence: coach, nutrition analysis, reports, safety layer.
- M3 Insight: analytics, wellness score.
- M4 Hardening: security, QA, production readiness.
- M5 Beta with real users after clinical review.
- Later: device integrations, multi-user, coach/clinic roles.

## Priority calls
1. Safety and data trust before breadth of AI features.
2. Manual entry first. Device integrations come after the data model is proven.
3. No clinical claims until qualified clinicians review content.

## Risks reported to CEO
See `docs/management/RISK_REGISTER.md`. Top three: clinical liability of AI advice, health data regulation (varies by jurisdiction), and AI cost per user.
