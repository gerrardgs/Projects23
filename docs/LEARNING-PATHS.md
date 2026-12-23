# Learning Paths

What to learn for a role or a technology, in which order, and how to prove it. Use it to teach yourself, to plan someone else's learning, or to let an agent coach you. For delivering a task, start from [domain coverage](../.agents/domain-coverage.md) instead.

The paths, order and projects below are our own. For a second opinion on coverage, browse [roadmap.sh](https://roadmap.sh/). Its content is licensed for personal use, so nothing from it is copied here. Learning links were opened on 2026-12-23. They lead to the official or original source; some of those sites ask you to sign in or sell extra material.

## How to use a path

1. Pick **one** path and one project. Write down what you can already do without help.
2. Learn the smallest piece the project needs next, from the source in the table.
3. Build it yourself first. Then ask an agent to review it with the linked skill, and to explain rather than rewrite.
4. Finish only when the "Proof" is true on a clean machine and you can explain each decision without notes.
5. Write down what surprised you. That list is your next study plan.

**Material to practise with**: [course outlines](../.agents/skills/learning-coach/references/course-outlines.md), [project ideas](../.agents/skills/learning-coach/references/project-ideas.md), a [SQL course](../.agents/skills/learning-coach/assets/sql-course/README.md) that checks your answers, and [career and interviews](../.agents/skills/learning-coach/references/career-and-interviews.md).

When an agent is the coach: ask what the learner has tried, give the next hint rather than the full solution, check understanding with a small variation, and never claim the learner knows something they have not shown. The full method is the [learning-coach](../.agents/skills/learning-coach/SKILL.md) skill.

## Foundations, for every path

| Learn | Source | Proof |
| :--- | :--- | :--- |
| Shell, editor, automation | [Missing Semester (MIT)](https://missing.csail.mit.edu/), [Debian Reference](https://www.debian.org/doc/manuals/debian-reference/) | A script that survives file names with spaces and stops on errors |
| Git | [Pro Git](https://git-scm.com/book/en/v2), [Learn Git Branching](https://learngitbranching.js.org/) | Recover a deleted commit; resolve a conflict and explain it |
| Algorithms and data structures | [MIT 6.006](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/), [our summary](../.agents/skills/backend-engineering/references/algorithms-and-complexity.md) | Make a slow function fast, with timings at three input sizes |
| Networks | [our summary](../.agents/skills/it-operations/references/networking-fundamentals.md), [Beej's network guide](https://beej.us/guide/bgnet/) | Diagnose a broken connection and name the failing layer |
| Computer science, complete | [OSSU](https://ossu.dev/) | A finished course project, not a watched video |

## Roles

| Role | Order | Skills and references here | Project that proves it |
| :--- | :--- | :--- | :--- |
| Backend | One language, HTTP, SQL, testing, security, caching, queues, operation | [backend-engineering](../.agents/skills/backend-engineering/SKILL.md), [SQL](../.agents/skills/backend-engineering/references/sql-queries.md), [security-hardening](../.agents/skills/security-hardening/SKILL.md) | A booking API that never double-books under parallel requests, with a test that shows it |
| Frontend and full stack | HTML, CSS, JavaScript, accessibility, TypeScript, one framework, then a backend | [web-frontend-engineering](../.agents/skills/web-frontend-engineering/SKILL.md), [MDN Learn](https://developer.mozilla.org/en-US/docs/Learn_web_development) | A form-heavy app usable by keyboard only and on a slow connection |
| Mobile | Language, platform guidelines, state, offline, release | [mobile-engineering](../.agents/skills/mobile-engineering/SKILL.md), [Android](https://developer.android.com/courses), [SwiftUI](https://developer.apple.com/tutorials/swiftui), [Flutter](https://docs.flutter.dev/learn), [React Native](https://reactnative.dev/docs/getting-started) | A notes app that keeps working offline and merges changes later |
| DevOps, cloud, reliability | Linux, networks, containers, CI, infrastructure as code, Kubernetes, observability | [ci-cd-pipeline](../.agents/skills/ci-cd-pipeline/SKILL.md), [cloud-infrastructure](../.agents/skills/cloud-infrastructure/SKILL.md), [Google SRE books](https://sre.google/books/) | A service you can destroy and rebuild from code, restoring its data |
| Database administrator | SQL, transactions, indexes, plans, backup, upgrades | [PostgreSQL](../.agents/skills/backend-engineering/references/postgresql.md), [official tutorial](https://www.postgresql.org/docs/current/tutorial.html) | Restore a database to one minute before a mistaken delete |
| Data analyst, BI | Questions, SQL, statistics, modelling, charts, communication | [data-analysis](../.agents/skills/data-analysis/SKILL.md), [BI and DAX](../.agents/skills/data-analysis/references/bi-and-dax.md), [Power BI training](https://learn.microsoft.com/en-us/training/powerplatform/power-bi) | A one-page report whose totals match a separate SQL query |
| Data engineer | SQL, Python, modelling, orchestration, streaming, quality | [data-engineering](../.agents/skills/data-engineering/SKILL.md), [dimensional modelling](../.agents/skills/data-engineering/references/dimensional-modelling.md) | A pipeline you can run twice, or for last month, with the same result |
| Machine learning, MLOps | Statistics, Python, baselines, evaluation, deep learning, serving, monitoring | [machine-learning](../.agents/skills/machine-learning/SKILL.md), [ML Crash Course](https://developers.google.com/machine-learning/crash-course), [scikit-learn guide](https://scikit-learn.org/stable/user_guide.html), [PyTorch tutorials](https://docs.pytorch.org/tutorials/) | A model that beats a simple baseline on data it never saw, reproducible from scratch |
| AI engineer, agents | Model APIs, evaluation, retrieval, tools, security, cost | [llm-applications](../.agents/skills/llm-applications/SKILL.md), [rag-systems](../.agents/skills/rag-systems/SKILL.md), [ai-agent-systems](../.agents/skills/ai-agent-systems/SKILL.md), [Hugging Face courses](https://huggingface.co/learn), [MCP](https://modelcontextprotocol.io/docs/getting-started/intro) | A document assistant with a scored evaluation set, that says "I don't know" |
| LLM inference | GPU memory, batching, KV cache, quantisation, load testing | [LLM inference optimisation](../.agents/skills/ml-inference-serving/references/llm-inference-optimisation.md), [vLLM](https://docs.vllm.ai/en/latest/) | A before-and-after load test, with quality scores for both |
| Security, AI red teaming | Networks, web, threat modelling, testing with permission, reporting | [security-hardening](../.agents/skills/security-hardening/SKILL.md), [AI red teaming](../.agents/skills/llm-applications/references/ai-red-teaming.md), [Web Security Academy](https://portswigger.net/web-security), [OWASP testing guide](https://owasp.org/projects/web-security-testing-guide) | A report on your own test system: finding, proof, impact, fix, retest |
| QA | Test design, API and browser automation, performance, accessibility | [quality-assurance](../.agents/skills/quality-assurance/SKILL.md), [Playwright](https://playwright.dev/docs/intro) | A suite that catches ten bugs you planted, without flaky runs |
| Software architect | Several systems built, trade-offs, distributed systems, decision records | [software-architecture](../.agents/skills/software-architecture/SKILL.md), [MIT 6.824](https://pdos.csail.mit.edu/6.824/), [Azure Architecture Center](https://learn.microsoft.com/en-us/azure/architecture/) | Two designs for one problem, a decision record, and the condition that would reverse it |
| Network engineer, administrator | Addressing, routing, DNS, identity, monitoring, automation | [it-operations](../.agents/skills/it-operations/SKILL.md) | A small lab network from a written plan, rebuilt by script |
| Game developer | Game loop, input, physics, performance, then networking | [Godot introduction](https://docs.godotengine.org/en/stable/getting_started/introduction/index.html), [Unity Learn](https://learn.unity.com/) | A finished small game with a stable frame time on a weak device |
| Blockchain | Cryptography basics, contract security, testing, auditing | [Solidity documentation](https://docs.soliditylang.org/en/latest/), [domain coverage](../.agents/domain-coverage.md) section 4 | A contract with fuzz and invariant tests, kept on a test network |
| Technical writer, developer relations | Audience, structure, runnable samples, measurement | [technical-documentation](../.agents/skills/technical-documentation/SKILL.md), [Google technical writing](https://developers.google.com/tech-writing) | A guide a stranger completes without asking you anything |
| Product manager, engineering manager | Discovery, evidence, priorities, delivery measures, people | [product and people roles](../.agents/skills/feature-specification/references/product-and-people-roles.md), [feature-specification](../.agents/skills/feature-specification/SKILL.md) | One decision note: evidence, options, choice, result measured later |

Design and front-end craft (UX, product design, design systems, SEO) have their own paths in [Projects 24](https://github.com/gerrardgs/Projects24).

## Languages, frameworks and platforms

Any technology, listed or not, follows [technology-adoption](../.agents/skills/technology-adoption/SKILL.md): read the official guide for the version you use, build something small, then learn testing, packaging and security for it.

| Kind | Official starting points |
| :--- | :--- |
| Languages | [Python](https://docs.python.org/3/tutorial/), [TypeScript](https://www.typescriptlang.org/docs/handbook/intro.html), [Go](https://go.dev/learn/), [Rust](https://doc.rust-lang.org/book/), [Java](https://dev.java/learn/), [Kotlin](https://kotlinlang.org/docs/getting-started.html), [C#](https://learn.microsoft.com/en-us/dotnet/csharp/tour-of-csharp/), [Swift](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/), [C and C++](https://isocpp.org/get-started), [PHP](https://www.php.net/manual/en/getting-started.php), [Ruby](https://www.ruby-lang.org/en/documentation/), [Scala](https://docs.scala-lang.org/scala3/book/introduction.html), [R](https://r4ds.hadley.nz/) |
| Server frameworks | [Node.js](https://nodejs.org/learn), [Django](https://docs.djangoproject.com/en/stable/intro/), [Rails](https://guides.rubyonrails.org/getting_started.html), [Spring](https://spring.io/guides/), [ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/), [Laravel](https://laravel.com/docs), [GraphQL](https://graphql.org/learn/) |
| Data | [pandas](https://pandas.pydata.org/docs/getting_started/index.html), [Redis](https://redis.io/docs/latest/develop/get-started/), [Elasticsearch](https://www.elastic.co/docs/get-started), [MongoDB](https://learn.mongodb.com/) |
| Platforms | [Docker](https://docs.docker.com/get-started/), [Kubernetes](https://kubernetes.io/docs/tutorials/), [Terraform](https://developer.hashicorp.com/terraform/tutorials), [AWS](https://skillbuilder.aws/), [Azure](https://learn.microsoft.com/en-us/training/), [Google Cloud](https://cloud.google.com/learn/training), [Cloudflare Workers](https://developers.cloudflare.com/workers/get-started/guide/) |

The Laravel address refused our automated check (HTTP 403), so open it in a browser.

## Working with AI coding tools

Learn to specify, review and verify before you learn to delegate. Read [ai-agent-systems](../.agents/skills/ai-agent-systems/SKILL.md), [agent-delivery-loop](../.agents/skills/agent-delivery-loop/SKILL.md) and [rigorous-code-audit](../.agents/skills/rigorous-code-audit/SKILL.md). Proof: you find the error in a plausible, wrong change that an agent wrote, before a test does.
