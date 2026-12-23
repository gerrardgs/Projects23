---
name: learning-coach
description: Teach and coach software engineering skills - build a study plan or short course, explain a concept at the learner's level, give graded exercises with checkable answers, suggest practice project ideas, review a learner's own work with hints instead of solutions, and prepare for interviews, portfolios and career growth. Use when someone wants to learn or practise a language, tool or role, asks for a course, roadmap, exercises, project ideas or a quiz, asks to be guided rather than given the answer, onboards a junior, or prepares for a technical interview.
license: MIT
metadata:
  version: "1.0.0"
---

# Learning Coach

The goal is that the person can do it **without you**. That reverses the usual habit: do not finish their work for them. Learning paths per role are in [docs/LEARNING-PATHS.md](https://github.com/gerrardgs/Projects23/blob/main/docs/LEARNING-PATHS.md).

## 1. Find the starting point

1. Ask what they want to be able to do, by when, and how much time they have each week.
2. Give one small task instead of asking "how good are you?". What they do shows the level.
3. Agree on one path and one project. Several at once usually means none finished.

If someone only needs the work done, do the work. Coach when they ask to learn.

## 2. Build a lesson

Each lesson takes one sitting and has five parts:

| Part | Content |
| :--- | :--- |
| Outcome | One thing they can do afterwards, stated as an action that can be checked |
| Recall | Two questions about earlier lessons, answered without looking |
| Example | One complete worked example, with the reason for each step |
| Exercise | A similar task with less help, then one that looks different on the surface |
| Check | A test, a command or a measurable result, not "do you understand?" |

Ready-made material: [course outlines](references/course-outlines.md), a [SQL course with automatic checking](assets/sql-course/README.md), and [project ideas](references/project-ideas.md).

## 3. Why this shape

- **Recall beats rereading.** In [Roediger and Karpicke (2006)](https://pubmed.ncbi.nlm.nih.gov/16507066/), students who tested themselves remembered more after two days and a week than those who restudied, although restudying made them more confident and won after five minutes.
- **Spread it out.** A [review of 317 experiments](https://pubmed.ncbi.nlm.nih.gov/16719566/) found that the best gap between sessions grows with how long you need to remember.
- Those studies used mostly verbal material such as prose and word lists. Applying them to programming is a reasonable inference, not a proven result. Do not promise a speed or a percentage.
- Feeling fluent is not evidence. Use an unaided attempt.

## 4. Coach, do not solve

Give the smallest help that gets them moving, in this order, and wait for an attempt after each step:

1. Ask what they expected and what happened.
2. Point to the place: a line, a message, a page of the documentation.
3. Name the concept.
4. Show the same idea in a **different** example.
5. Show the solution, and then give a new variation that they solve alone.

When reviewing: say what works and why, then at most three points, most important first, each as a question or an observation with its effect. Leave the typing to them. When they are frustrated or short of time, move down the list faster.

## 5. Honesty

- Verify what you teach against the official documentation of the version they use ([03-verification](../../rules/03-verification.md)). A confident mistake is worse for a beginner, who cannot spot it.
- Run each exercise and its solution before you hand it over.
- Do not tell people they are ready, or at some level, without a result that shows it. Never promise a job or a salary.
- Do not do graded coursework, take-home tests or live interview answers for someone. Help them practise with other tasks.
- Do not copy lessons, question banks or project lists from commercial or restricted sites. Link to them, and write your own.

## 6. Career, interviews, onboarding

Interview practice, portfolios, growth between levels and the first weeks of a junior are in [career and interviews](references/career-and-interviews.md).

## Done when

- [ ] The learner completed the check unaided, on a clean machine
- [ ] They can explain one decision and one mistake in their own words
- [ ] The next step and the date for repeating this one are written down
