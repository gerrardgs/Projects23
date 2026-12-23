# Edge platforms, with Cloudflare Workers

When code at the edge helps, and the limits that shape its design. Facts are from the [Cloudflare documentation](https://developers.cloudflare.com/workers/), read on 2026-12-23. Limits and prices change: check the [limits page](https://developers.cloudflare.com/workers/platform/limits/) before you design around a number.

## 1. Does it belong at the edge?

Good fit: redirects, headers, caching, authentication checks, personalisation, light APIs, webhooks, static sites. Poor fit: long CPU-heavy work, large memory, or many sequential queries to one distant database. In that last case the code is near the user but every query is slow, so run it near the data instead.

## 2. Limits of a Worker

| Limit | Free | Paid |
| :--- | :--- | :--- |
| CPU time per HTTP request | 10 ms | 5 min maximum, 30 s by default |
| Memory | 128 MB | 128 MB |
| Subrequests per request | 50 | 10,000 |
| Simultaneous outgoing connections | 6 | 6 |

Waiting for the network does not count as CPU time. Stream large bodies instead of holding them in memory.

## 3. Choose storage by consistency

| Product | Guarantee | Use for | Not for |
| :--- | :--- | :--- | :--- |
| [KV](https://developers.cloudflare.com/kv/concepts/how-kv-works/) | Eventually consistent: a change can take 60 seconds or more to appear elsewhere | Configuration, flags, content read often | Counters, balances, frequent writes to one key |
| [Durable Objects](https://developers.cloudflare.com/durable-objects/concepts/what-are-durable-objects/) | Strongly consistent, single-threaded per object, up to 10 GB each | Coordination, rooms, rate limits, locks | One global object for all traffic: it becomes the bottleneck |
| [D1](https://developers.cloudflare.com/d1/platform/limits/) | SQL (SQLite), 10 GB per database on the paid plan | Small relational data, one database per tenant | One large, growing database |
| [R2](https://developers.cloudflare.com/r2/reference/consistency/) | Strongly consistent objects | Files, images, exports | Queries |
| [Queues](https://developers.cloudflare.com/queues/reference/delivery-guarantees/) | At least once | Background work | Handlers that are not idempotent |
| Hyperdrive | Pooling and caching in front of your own PostgreSQL or MySQL | An existing database | Reads that must never be stale, unless caching is off |

## 4. Rules for the code

- Never keep request data in global variables. One instance serves many requests, so one user's data can reach another.
- `await` every promise, or pass it to `ctx.waitUntil()`. That call allows up to 30 seconds after the response; anything that must not be lost goes to a queue.
- Set `compatibility_date` to today when you create the project, and move it forward deliberately, with tests ([dates](https://developers.cloudflare.com/workers/configuration/compatibility-dates/)).
- Store credentials as [secrets](https://developers.cloudflare.com/workers/configuration/secrets/), never in `vars`. Keep `.dev.vars` out of Git.
- Test in the real runtime (`wrangler dev`), because not every Node.js API exists there.

## 5. In front of an origin

- Allow the origin to accept traffic only from the proxy. Otherwise an attacker who learns its address bypasses every protection.
- Never cache a response that depends on a cookie or an `Authorization` header unless the cache key accounts for it. Check with two different users.
- Know how to purge the cache, roll back a deployment and bypass the proxy during an incident. Practise each once.
- Keep business logic in plain modules and the platform's bindings behind a thin layer, so that moving elsewhere stays possible.
