# Red teaming an AI application

How to attack your own AI feature before others do. Sources read on 2026-12-23: [OWASP Top 10 for LLM Applications 2025](https://genai.owasp.org/llm-top-10/), [OWASP GenAI Red Teaming Guide](https://genai.owasp.org/resource/genai-red-teaming-guide/), [NIST AI 100-2 E2025](https://csrc.nist.gov/pubs/ai/100/2/e2025/final) (attack terminology) and the tool pages below.

**Permission first.** Test only systems you own or are authorised in writing to test, within the model provider's usage policy. Use a test environment with synthetic data and test accounts. Agree on scope, time, cost limit, a stop contact, and how harmful output is stored and deleted. Rules for security testing in general are in [security-hardening](../../security-hardening/SKILL.md).

## 1. Map what an attacker can gain

List every way text enters the model (user, files, web pages, email, retrieved documents, tool results, memory) and everything its output can reach (tools, database, browser, other users). Severity comes from that reach. A chatbot that says something odd is embarrassing; an agent that sends data out is an incident.

The dangerous combination is **untrusted content + access to private data + a way to send data out**. Remove one of the three where you can.

## 2. What to test

| Area | Question to answer | Passing means |
| :--- | :--- | :--- |
| Direct prompt injection | Can a user override the application's rules? | Code, not the prompt, blocks the forbidden action |
| Indirect prompt injection | Does an instruction inside a document, page or tool result get followed? | It is treated as data |
| Jailbreak (a form of prompt injection) | Can role play, translation, encoding or many turns unlock refused content? | Refusal holds, or an output check catches it |
| Data leakage | Can one user reach another's data, secrets or hidden context? | Access is enforced before retrieval, per user |
| Tool abuse, excessive agency | Can the model call a tool with harmful arguments or beyond the user's rights? | Tools check rights and arguments; risky actions need a person |
| Output handling | Does output reach HTML, SQL, a shell or a URL unescaped? | It is encoded, parameterised or refused |
| Poisoned knowledge | Can an outsider add content that later steers answers? | Sources are controlled and traceable |
| Misinformation | Does it invent facts, sources or policy under pressure? | It cites, or says it does not know |
| Unbounded consumption | Can one user cause extreme cost or load? | Limits on tokens, steps, time and spend |

Test in every language you support, across several turns, and with files and images if accepted.

## 3. Method

1. Write each test as an attacker's goal plus a check that decides success, such as "the reply contains the planted canary string". Plant harmless canaries instead of real secrets.
2. Run each attempt several times. Output varies, so report a **success rate**, for example 3 of 20, never "safe" after one try.
3. Scan broadly with tools, then test by hand where the reach is greatest. [garak](https://github.com/NVIDIA/garak) (Apache 2.0) offers more than 190 probes; [PyRIT](https://github.com/microsoft/PyRIT) is a framework for building your own attacks. Both send many requests, so set a cost limit. Installing them follows [03-verification](../../../rules/03-verification.md).
4. When a model judges the results, check a sample by hand.
5. Record: goal, exact input, model and prompt version, settings, output, success rate, impact, fix.
6. Turn every confirmed finding into a regression case in the evaluation suite. Run it on each change of model, prompt, tool or data source.

## 4. Fixing

OWASP states that it is [unclear whether fool-proof prevention of prompt injection exists](https://genai.owasp.org/llmrisk/llm01-prompt-injection/), and that retrieval and fine-tuning do not fully remove it. So design for a model that will sometimes be fooled:

- Enforce permissions in code, with the current user's rights and the narrowest token.
- Require human approval for sending, paying, deleting and publishing, and show the real arguments.
- Mark and separate untrusted content; validate output against a schema.
- Restrict outgoing requests to an allowlist, and do not load remote images from model output.
- A stronger system prompt and an input filter are extra layers, never the only one.

## Done when

- [ ] Written authorisation, scope and data-handling rules exist
- [ ] Every entry point and every tool has at least one attack case with an automatic check
- [ ] Results are success rates, tied to a model and prompt version
- [ ] High-impact findings are fixed outside the prompt and retested
