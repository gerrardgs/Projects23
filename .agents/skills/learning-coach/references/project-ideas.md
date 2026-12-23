# Practice project ideas

Projects written for this specification. Each one hides **one hard thing**, and the proof shows whether it was solved. Pick by the hard thing you want to learn, not by the subject. Keep to the smallest version that passes the proof, then stop or extend it.

Before you start, write the acceptance criteria ([feature-specification](../../feature-specification/SKILL.md)). Use invented or openly licensed data, never real people's.

## Level 1: a weekend

| Project | The hard thing | Proof |
| :--- | :--- | :--- |
| **Receipt splitter** (command line): shares a bill among friends | Rounding money | The shares always add up to the total, for 1,000 random bills |
| **Folder twin finder**: lists duplicate files | Large files, strange names | Handles a 5 GB file in little memory, and names with spaces, emoji and line breaks |
| **Prayer or bus timetable**: shows the next time | Dates, time zones, midnight | Tests pass with the clock set to 23:59, 29 February and another zone |
| **Log detective**: reports the slowest and most frequent errors | Streaming, broken lines | A 2 GB log in constant memory, with malformed lines counted instead of a crash |
| **Link health checker** for a website | Limited parallelism, timeouts | Ten at a time, obeys `robots.txt`, and one dead server does not stop the run |
| **Personal dictionary**: search words you saved | Unicode and ranking | Finds `café` when you type `cafe`, whichever way the accent is stored |

## Level 2: two to four weeks

| Project | The hard thing | Proof |
| :--- | :--- | :--- |
| **Shared room booking** | Races | 50 parallel requests for one slot give one booking |
| **Village savings ledger** | Correct money and history | Balances are calculated from entries nobody can edit, and a correction is a new entry |
| **Webhook mailbox**: receives, stores and replays events | Duplicates, signatures, order | The same event sent five times acts once, and a forged one is refused |
| **Offline field survey** (mobile or web) | Synchronising | Two phones edit offline, and both changes survive or the conflict is shown |
| **Short links with statistics** | Many reads, abuse | 1,000 requests a second on your laptop, and it refuses links to internal addresses |
| **Study group matcher** | A solver instead of nested loops | 200 people with constraints in under ten seconds, or a clear statement of what cannot be met |
| **Price tag reader**: photo to structured data | Judging a model | A scored set of 100 photos, and "unsure" goes to a person |
| **Neighbourhood air report** | Dirty sensor data | A dashboard that shows gaps as gaps, and totals that match raw data |

## Level 3: one to three months

| Project | The hard thing | Proof |
| :--- | :--- | :--- |
| **Tiny key-value store** that survives crashes | Durability | Kill it at random 1,000 times: no acknowledged write is lost |
| **Queue with workers** | At-least-once delivery, poisoned messages | Kill workers during jobs: every job finishes, and a bad one ends in a separate queue |
| **Multi-tenant invoicing** | Isolation | An automatic test tries every endpoint as the wrong tenant and gets nothing |
| **Policy assistant** over public regulations | Grounded answers | An evaluation set with sources, unanswerable questions and hidden instructions in documents |
| **Deploy platform for one team** | Safe change | A bad release rolls back by itself before a person notices |
| **Live auction** | Realtime, order, fairness | Two servers, dropped connections and equal bids, with one winner everyone agrees on |
| **Small language** with its own interpreter | Parsing, error messages | A stranger fixes their mistake from your error message alone |
| **Fault laboratory** | Resilience | Three experiments with a stated expectation, one of which proves you wrong |

## Make it yours

- Change the audience: the same booking tool for a clinic, a mosque hall or a tool library has different rules.
- Add one constraint: no framework, 50 MB of memory, no network, or a user who cannot see the screen.
- Solve a problem of someone you can talk to. Their complaints teach more than extra features.

## Finish it properly

- [ ] A stranger runs it by following the README
- [ ] The proof above is an automatic test, and fails when you break the code
- [ ] No secrets, and dependencies checked
- [ ] A short note: the hard thing, what you tried first, why it failed, what you would change
