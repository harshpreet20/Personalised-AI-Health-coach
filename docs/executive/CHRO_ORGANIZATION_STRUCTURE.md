# CHRO Organization Structure

Status: APPROVED | Owner: CHRO

Reality statement: this is a single AI agent simulating an executive structure as separate workstreams with separate documents, review checkpoints and sign-off records. No independent teams or subagents were spawned in this build. Sign-offs recorded as "simulated review" are engineering self-review, not independent approval. Human sign-offs (clinical, legal, security audit) remain open items.

## Reporting lines
CEO > CTO, CPO, COO, CFO, CMO, Chief Medical Officer, CISO. CTO > CAIO, CDO, CQA, Engineering. COO > CHRO.

## Responsibility matrix (R responsible, A accountable, C consulted)
| Area | CEO | CTO | CPO | COO | CFO | CMO | MedO | CISO | CAIO | CDO | CQA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Vision | A | C | C | | C | C | C | | | | |
| Architecture | | A | C | | | | | C | C | C | |
| Features | C | C | A | R | | | C | | | C | |
| Clinical safety | | C | C | | | | A | | R | | C |
| Security | | C | | | | | | A | | C | C |
| AI quality | | C | | | | | C | | A | C | R |
| Data model | | C | C | | | | | C | C | A | |
| Release | C | A | C | R | | | C | C | | | R |
| Budget | C | C | | C | A | | | | | | |

## Departments
| Department | Owner | Mission | Dependencies | Acceptance |
|---|---|---|---|---|
| Executive Strategy Office | CEO | Direction and priorities | all | Approved roadmap |
| Product and UX | CPO | Usable, consistent experience | Medical, Data | Acceptance criteria met per module |
| Engineering | CTO | Build and maintain platform | Security, Data | CI green, standards met |
| AI and ML | CAIO | Grounded safe coach | Medical, Data | Eval suite passes |
| Health Data and Analytics | CDO | Data integrity and metrics | Engineering | Calculations verified |
| Medical Safety | Medical Officer | Clinical guardrails | AI | Checklist signed by a clinician |
| Cybersecurity | CISO | Protect user data | Engineering | Checklist closed |
| Quality Assurance | CQA | Prove it works | all | Release checklist complete |
| Finance and Operations | CFO and COO | Budget and delivery | all | Verified cost model, tracker current |
| Marketing and Growth | CMO | Acquisition and retention | Medical (claims) | Claims reviewed |

## Procedures
Feature flow follows the 9-step executive review in the directive. Conflicts: document, list affected departments, options, recommendation, escalate. Security and medical safety requirements are not overridable.
