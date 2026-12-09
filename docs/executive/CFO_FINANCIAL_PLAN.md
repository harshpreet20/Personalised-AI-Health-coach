# CFO Financial Plan

Status: DRAFT, assumptions unverified | Owner: CFO

No vendor prices are asserted here. Every figure below is a variable to be filled after verifying current published pricing. Commitments require that verification and explicit authorization.

## Cost drivers
| Driver | Unit | How to estimate | Price source (to verify) |
|---|---|---|---|
| Database and auth | per project / month | Supabase plan tier, database size | Supabase pricing page |
| File storage | GB-month plus egress | avg report size x uploads per user | Supabase pricing page |
| Hosting | per month | Vercel plan, function usage | Vercel pricing page |
| LLM text | per million tokens in/out | tokens per coach turn x turns per user per month | OpenAI pricing page |
| LLM vision | per image | photos per meal logged | OpenAI pricing page |
| Monitoring | per month | error reporting tier | vendor page |

## Per-user AI cost model (formula)
monthly_ai_cost = coach_turns x (input_tokens x p_in + output_tokens x p_out) + reports x report_tokens x p + photos x p_img

Variables to measure in beta: coach_turns per active user, context size after trimming, report frequency. Controls: context trimming, response caching for daily reports, per-user daily quota, cheaper model for classification.

## Subscription strategy (hypothesis)
Free tier with logging and trends. Paid tier gating AI usage that has real variable cost. Price must exceed measured cost per paying user with margin, validated in beta.

## Financial projections
Not produced. Requires verified pricing and beta usage data. Producing numbers now would be fabrication.

## Cost optimization
Cache daily reports, summarise long history into stored aggregates, prompt size budgets, quotas, batch weekly reports off-peak.
