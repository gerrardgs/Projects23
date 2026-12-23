# Course outlines

Short courses you can teach or follow. Each row is one lesson: what the learner can do afterwards, and the check that shows it. The outlines, exercises and checks are our own. The knowledge is in the linked references. Adjust the pace: skip a lesson when its check already passes.

## 1. SQL (runnable)

Twelve exercises with automatic checking: [SQL course](../assets/sql-course/README.md). Read [SQL queries](../../backend-engineering/references/sql-queries.md) beside it.

## 2. Git without fear

Reference: [git recovery](../../change-existing-code/references/git-recovery.md).

| # | Can do | Check |
| :--- | :--- | :--- |
| 1 | Explain working tree, index and commit | Predict what `git diff` and `git diff --staged` show after four edits, then run them |
| 2 | Make small commits from a messy change | Split one file with two unrelated edits into two commits (`git add -p`) |
| 3 | Branch, merge, resolve a conflict | Both intentions survive, and the tests pass |
| 4 | Undo at every stage | For each of six situations, name the command **before** running it |
| 5 | Rescue lost work | Bring back a commit after `reset --hard`, and a deleted branch |
| 6 | Find the commit that broke something | `git bisect run` finds the one the coach planted |

## 3. Backend: one service, eight steps

Build one small service all the way. Suggested subject: bookings for a shared room.

| # | Can do | Check | Reference |
| :--- | :--- | :--- | :--- |
| 1 | HTTP: methods, status codes, headers | Talk to the service with `curl` only, including three correct failures | [API design](../../backend-engineering/references/api-design.md) |
| 2 | Validate input at the boundary | Ten bad requests get a clear 4xx and never a 500 | [error handling](../../../rules/05-error-handling.md) |
| 3 | Model data with constraints | The database refuses an invalid booking with the application switched off | [SQL queries](../../backend-engineering/references/sql-queries.md) |
| 4 | Test behaviour | Break one rule in the code: a test fails | [test-engineering](../../test-engineering/SKILL.md) |
| 5 | Sign-in and permissions | User A gets 404 or 403 for every record of user B | [authentication](../../backend-engineering/references/authentication.md) |
| 6 | Survive parallel requests | 50 simultaneous bookings, one success | [concurrency](../../backend-engineering/references/realtime-and-concurrency.md) |
| 7 | Cache correctly | A second request is served faster, and never shows another user's data | [HTTP caching](../../backend-engineering/references/http-caching.md) |
| 8 | Operate it | Someone else deploys it, breaks it and finds the cause from its logs alone | [deploy-and-release](../../deploy-and-release/SKILL.md) |

## 4. Containers to production

| # | Can do | Check |
| :--- | :--- | :--- |
| 1 | Containerise an application | It runs as a non-root user, and the image holds no secret or build tool |
| 2 | Run several parts together | One command starts application and database on a clean machine |
| 3 | Automate checks | A failing test blocks the merge |
| 4 | Describe infrastructure as code | Destroy it, recreate it, and see no difference |
| 5 | Run on Kubernetes | Kill a pod under load: users see no error |
| 6 | See what happens | From a graph and a trace, name the slow part |
| 7 | Recover | Restore the database from backup and write down the time it took |

References: [ci-cd-pipeline](../../ci-cd-pipeline/SKILL.md), [cloud-infrastructure](../../cloud-infrastructure/SKILL.md).

## 5. AI features that can be trusted

| # | Can do | Check | Reference |
| :--- | :--- | :--- | :--- |
| 1 | Write a prompt against examples | Ten cases written first, with a score for two versions | [prompting](../../llm-applications/references/prompting.md) |
| 2 | Get structured output | Invalid output is caught by code, not by the user | [llm-applications](../../llm-applications/SKILL.md) |
| 3 | Answer from documents | Every claim links to a passage, and unanswerable questions get "not stated" | [rag-systems](../../rag-systems/SKILL.md) |
| 4 | Give a model tools | A tool refuses what the current user may not do | [ai-agent-systems](../../ai-agent-systems/SKILL.md) |
| 5 | Attack it | A hidden instruction in a document fails to trigger an action, in 20 tries | [AI red teaming](../../llm-applications/references/ai-red-teaming.md) |
| 6 | Know the cost | Cost and time per request, before and after one improvement | [llm-applications](../../llm-applications/SKILL.md) |

## 6. From data to a decision

| # | Can do | Check |
| :--- | :--- | :--- |
| 1 | Turn a vague wish into a question | A sentence naming the decision, the metric and the period |
| 2 | Distrust data first | Five planted problems found: duplicates, gaps, units, time zone, a changed definition |
| 3 | Summarise without misleading | Median and spread beside the mean, with group sizes |
| 4 | Compare groups fairly | Names one other explanation and what would test it |
| 5 | Choose a chart | A colleague reads the message in five seconds |
| 6 | Model it for reuse | A small star schema whose totals match the raw data |

References: [data-analysis](../../data-analysis/SKILL.md), [dimensional modelling](../../data-engineering/references/dimensional-modelling.md).

## 7. Making your own course

1. Write the final check first, then the lessons that lead to it.
2. Order by need: teach a thing in the lesson before it is used, not all theory in front.
3. Try it with one person, watch where they stop, and fix the lesson rather than the learner.
4. Date it and name the versions. Run every solution again when a version changes.
