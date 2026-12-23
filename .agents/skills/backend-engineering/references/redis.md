# Redis and Valkey

How to use an in-memory store without losing data you thought was safe. Written from the [Redis documentation](https://redis.io/docs/latest/), read on 2026-12-23. Commands are shared with [Valkey](https://valkey.io/), the BSD-licensed fork backed by the Linux Foundation; check its own documentation for version differences.

**Licence.** From Redis 8 on, Redis Open Source is offered under RSALv2, SSPLv1 or AGPLv3, at your choice ([licences](https://redis.io/legal/licenses/)). Have the owner confirm the choice before you embed it in a product or offer it as a service.

## 1. Decide what losing it means

| Role | Persistence | Eviction |
| :--- | :--- | :--- |
| Cache: can be rebuilt | None, or snapshots for a warm start | `allkeys-lru` or `allkeys-lfu` |
| Sessions, rate limits, queues | AOF, fsync every second | `noeviction`, plus an alert on memory |
| The only copy of data | Prefer a database | - |

Do not mix a cache and data that must stay in one instance: one eviction policy cannot serve both.

- **RDB** takes point-in-time snapshots. Compact and good for backups, but a crash loses everything since the last one.
- **AOF** logs each write. With the default fsync every second, a crash can lose about a second of writes. The documentation advises using both when you need safety closer to a database ([persistence](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/)).
- **Replication is asynchronous.** A failover can lose acknowledged writes. `WAIT` narrows the window and does not make the store strongly consistent.

## 2. Memory

Set `maxmemory`, and leave room for replication and persistence buffers. With [`noeviction`](https://redis.io/docs/latest/develop/reference/eviction/), writes fail with an error when memory is full. The `volatile-*` policies evict only keys that have a TTL, so with none they behave like `noeviction`. Give every cache key a TTL, with a little random spread so that many do not expire together.

## 3. Cache patterns

- **Cache-aside** is the default: read the cache, on a miss read the database and fill it. On a write, update the database, then delete the key rather than writing a new value.
- **Stampede**: when a hot key expires, let one request rebuild it (a short lock or request coalescing) and serve the old value to the rest.
- **Missing records**: cache "not found" briefly, or a flood of unknown IDs reaches the database.
- **Keys** carry every input that changes the answer: tenant, user or role, locale, version. A missing tenant is a data leak.
- The service must still work, more slowly, when the cache is empty or down. Test that.

## 4. Commands that hurt

- The server runs commands one at a time, so one slow command delays everyone.
- Do not use `KEYS` in production. Use `SCAN`: it returns every element present for the whole iteration, may return some more than once, and may or may not return elements added or removed meanwhile.
- Watch for big keys and for reading whole large sets or hashes. Delete large ones with `UNLINK`.
- Batch round trips with a pipeline. For several steps that must be atomic, use a Lua script or function, and keep it short.

## 5. Messaging

[Pub/Sub](https://redis.io/docs/latest/develop/pubsub/) delivers at most once: a disconnected subscriber misses the message. [Streams](https://redis.io/docs/latest/develop/data-types/streams/) keep entries and support consumer groups with acknowledgement, so handlers must be idempotent. For long retention, replay and many consumers, use a log such as Kafka.

## 6. Locks

`SET key random_value NX PX 30000`, released by a script that deletes the key only if the value still matches ([pattern](https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/)).

That is enough to avoid doing work twice. It is not enough when two holders would corrupt data: a paused process can wake after its lock expired and still write. Then the protected resource must check a **fencing token**, a number that rises with every lock and lets it reject an older holder ([Kleppmann](https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html)). Often a database constraint or transaction is simpler and safer.

## 7. Cluster and security

- Redis Cluster spreads keys over 16,384 hash slots. Multi-key operations need keys in one slot: use a hash tag, `{user:42}:cart`. One hot tag overloads one node.
- Redis is [designed for trusted clients in trusted environments](https://redis.io/docs/latest/operate/oss_and_stack/management/security/). Never expose it to the internet. Use a private network, TLS, and ACL users limited to the commands and key patterns they need.

## Done when

- [ ] What happens on a crash, a failover and a full memory is written down and tested
- [ ] `maxmemory`, policy, TTLs and alerts are set; no `KEYS`, no unbounded structures
- [ ] The application works with the cache empty and with it down
