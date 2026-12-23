# Product, engineering management and developer relations

How an agent supports work whose result is a decision or a relationship rather than code. Sources were read on 2026-12-23. The agent prepares evidence and drafts. **People decide** about priorities, budgets, hiring and performance.

## 1. Product management

1. **Outcome first.** Write the change in behaviour or result you want, today's value, the target and the date. A feature list is not an outcome.
2. **Problems before solutions.** An [opportunity solution tree](https://www.producttalk.org/opportunity-solution-trees/) links the outcome to customer needs, then to possible solutions, then to tests. Compare several solutions before choosing one.
3. **Evidence.** Mark each claim as observed (data, interview), assumed or unknown. Test the assumption that would sink the idea first, with the cheapest test that could prove it wrong.
4. **Prioritise openly.** [RICE](https://www.intercom.com/blog/rice-simple-prioritization-for-product-managers/) is reach x impact x confidence / effort. It is useful for exposing disagreement, not as a verdict. Show the inputs, and never invent them.
5. **Roadmap** by outcome and confidence (now, next, later). Give dates only where someone has committed to them.
6. **After release**, compare with the target on the date you set, then keep, change or remove the feature.

In Scrum the Product Owner is [one person, not a committee](https://scrumguides.org/scrum-guide.html), and a Sprint lasts one month or less. Use the framework the team already has.

## 2. Engineering management

- **Delivery**: DORA measures [five things](https://dora.dev/guides/dora-metrics/): change lead time, deployment frequency, failed deployment recovery time, change fail rate and deployment rework rate. Measure per application, over time. DORA warns against turning a metric into a goal and against comparing very different applications.
- **Never score individuals** by commits, lines, tickets or hours online. The numbers are easy to game and miss reviewing, mentoring and design. An agent must refuse to present such a ranking as a measure of performance.
- **One-to-ones** are not status meetings: a regular time, an agenda that both add to but the team member mostly fills, and notes on what was promised ([GitLab's guide](https://handbook.gitlab.com/handbook/leadership/1-1/)).
- **Incidents**: [blameless postmortems](https://sre.google/sre-book/postmortem-culture/) look for causes in the system and end with owned, dated actions.
- **Capacity**: plan with room for support, incidents and leave. State technical debt as its effect on delivery or risk, with a cost to fix.
- **Hiring**: same questions and written criteria for every candidate, decided on evidence about the work. Laws on interviews and automated screening differ by country: get qualified advice.
- Notes about people are personal data. Do not paste them into a tool that has not been approved for them.

## 3. Developer relations

- The product is a developer's **time to first success**. Measure it: a clean machine, only the public documentation, a stopwatch. Fix what stopped you before writing more content.
- Structure documentation by need: tutorial, how-to, reference, explanation ([Diátaxis](https://diataxis.fr/), [technical-documentation](../../technical-documentation/SKILL.md)).
- Run every sample in CI against the current release. A broken sample costs more trust than a missing one.
- Send feedback to the product team as counted, linked reports, and tell people what happened to theirs.
- Be honest: say who you work for, disclose sponsorship, compare fairly and publish the method of any benchmark. Never use fake accounts, stars or reviews.
- Report activated and retained developers and questions resolved, not only followers and views.
