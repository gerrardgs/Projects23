# Writing prompts that hold up

Techniques that work across providers, and how to tell whether yours works. From the guides of [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) and [Google](https://ai.google.dev/gemini-api/docs/prompting-strategies), read on 2026-12-23. Advice changes with model generations, so your own evaluation decides. Structure and injection rules are in the [skill](../SKILL.md) sections 2 and 4.

## 1. Before you write

Write five to ten real inputs with the output you would accept, including one that should be refused and one with missing information. Without them you are judging by the last answer you saw.

## 2. What to put in

1. **The task and its purpose.** "Summarise for a nurse at shift change, who needs risks first" beats "summarise well". Give the reason for a rule, so that the model can apply it to a case you did not foresee.
2. **What done looks like**: format, length, language, what to leave out. Say what to do rather than only what to avoid.
3. **Examples**, when format or judgement is hard to describe. Anthropic suggests three to five. Make them relevant and different from each other, and include an edge case, because the model also copies accidental patterns such as length.
4. **Material, clearly separated** from instructions, for example in tags. With long documents, Anthropic advises placing them first and the question at the end.
5. **A way out**: "If the text does not say, answer `not stated`." Otherwise you invite invention.

## 3. When one prompt is not enough

| Problem | Try |
| :--- | :--- |
| Several jobs in one prompt, each done half | Separate calls, with a check in code between them |
| Wrong facts | Supply the source and ask for the supporting quotation, then verify in code that it exists |
| Weak reasoning | A model or setting with extended thinking. Judge the answer, not the explanation: a stated reasoning need not be the real cause |
| Arithmetic, dates, counting | A tool or ordinary code |
| Broken JSON | The provider's structured output feature, plus validation |
| Answers vary | A narrower task and examples. A low temperature reduces variation but does not guarantee identical output, and some models do not offer it |

## 4. Improve it like code

- Change one thing, run the whole set, compare. Keep the version, model and score together.
- Remove instructions that no test needs. Contradicting rules collect over time.
- Capital letters and "IMPORTANT" everywhere stop meaning anything.
- Test again when the model changes. Old tricks can stop working: prefilled assistant answers, for instance, are not supported on newer Claude models.
- Never rely on the prompt for security. Limits belong in code.

## 5. Asking a coding agent

State the goal, the files or behaviour concerned, the constraints, and the command that proves success. Ask for a plan when the change is large. Give the actual error text, not your theory of it. Then read the difference as you would a colleague's.
