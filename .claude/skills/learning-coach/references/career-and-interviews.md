# Career growth and interviews

Practice and honest preparation. Hiring customs and laws differ by country and company. Where no source is named, the text is experience-based advice, not research.

## 1. What grows between levels

Titles differ, so compare **scope and independence**, not years:

| Stage | Typical work | Evidence that you are moving on |
| :--- | :--- | :--- |
| Beginning | A clear task with help available | You finish without being chased, and ask early with what you tried |
| Independent | A feature from vague request to production | You find the missing requirement, and few problems come back |
| Senior | A problem area, with others | Others work better because of your designs, reviews and explanations |
| Beyond | Direction across teams | Good decisions happen without you in the room |

Keep a work log: the problem, what you did, the result with a number or a link, what you learned. Ten minutes a week. It becomes your review, your CV and your interview stories.

## 2. Preparing for an interview

1. Read the job description. List what they will probably test, and find your weakest relevant point.
2. Practise **aloud and with a time limit**. Knowing silently and explaining under pressure are different skills.
3. Prepare six true stories: a failure, a conflict, a hard bug, a trade-off, something you led, something you learned fast. For each: situation, what **you** did, result, what you would change.
4. Prepare questions about the work: how code reaches production, what happened in the last incident, how success is judged after six months.

**Coding.** Restate the problem, ask about size and edge cases, say a simple solution and its cost, improve it, then test it by hand with an empty and an extreme input. Study by pattern ([algorithms](../../backend-engineering/references/algorithms-and-complexity.md) section 3) and repeat a problem after a few days, without notes.

**System design.** Requirements and what is out of scope, rough numbers, data and API, a simple design that works, then its weakest point. Say what you gave up. Rough numbers take one line: one million users with ten requests a day are about 120 requests a second on average, so plan for several times that at peak.

**Debugging or code review.** Think in hypotheses: what would I see if this were the cause? Praise and criticise code, not its author.

**Not knowing** is normal. "I have not used that. I would expect ..., and I would check ..." beats a guess presented as fact. Do not use hidden AI help in a live interview. If a take-home task allows tools, say which you used.

## 3. Mock interview, run by an agent

Agree on role, level and length. Ask one question at a time, and wait. Do not help for the first few minutes. Afterwards give: two strong points with the exact moment, the one change with the most effect, and a similar question for next time. Score only against criteria shown beforehand, and do not predict whether the person will be hired.

## 4. Portfolio and CV

- Two or three finished projects with a written decision beat twenty started ones. Put first the thing you want to be asked about.
- For each: the problem, your part, the hard decision, the result. State clearly what was teamwork, course material or generated.
- Numbers must be true and explainable: "p95 from 900 ms to 210 ms, by removing a query per row".
- Show no employer's code, data or screenshots without permission.

## 5. If you are the interviewer

A [2022 re-analysis of selection research](https://pubmed.ncbi.nlm.nih.gov/34968080/) ranks **structured interviews** highest among the methods it compared, and also finds that all of them predict job performance less well than was thought. So:

- Ask every candidate the same job-related questions, and write down what a good answer contains **before** the first interview.
- Score each answer alone, before discussing with colleagues.
- Prefer a sample of real work, short and paid if it is long. Say which tools are allowed.
- Offer adjustments, and get qualified advice on discrimination and automated screening rules.

## 6. The first weeks of a junior

| When | Aim |
| :--- | :--- |
| Day 1 | The project runs on their machine, and what was missing in the instructions gets fixed by them |
| Week 1 | A small real change in production |
| Weeks 2 to 4 | A feature with a named partner, reviewed the same day |
| Month 2 and 3 | Owns something small, and explains it to the team |

Name one person who may always be asked. Give reasons in reviews. Let them write down what confused them: nobody else can see it any more.
