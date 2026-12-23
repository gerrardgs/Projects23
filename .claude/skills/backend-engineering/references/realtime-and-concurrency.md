# Realtime updates and concurrency

Sending changes to clients, and staying correct when things happen at the same time. Sources read on 2026-12-23.

## 1. Choose the simplest channel

| Need | Use | Watch |
| :--- | :--- | :--- |
| Updates every minute or so | Polling, with an `ETag` | Add random delay so that clients do not ask together |
| Server to client only: progress, notifications, model output | [Server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html) | Reconnects by itself and sends `Last-Event-ID`. Without HTTP/2, browsers allow [only six connections](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events) per site across all tabs |
| Both directions, often: chat, editing together, games | [WebSocket](https://www.rfc-editor.org/rfc/rfc6455) | You build reconnection, ordering and back-pressure yourself |
| Another server must be told | Webhook | See [api-integration](../../api-integration/SKILL.md) |

Rules for any open connection:

- The connection **will** drop. Give events an increasing number, and let the client ask for everything after the last one it saw. The database stays the truth and the channel only a hint.
- Reconnect with growing, random delay. Otherwise a restart brings every client back in the same second.
- Check rights when connecting **and** per subscription, and end the connection when rights are withdrawn. For WebSocket, check the `Origin` header: browsers do not apply the same-origin policy to it.
- Send a heartbeat more often than the shortest idle timeout on the path. Limit message size, message rate and connections per user.
- Give a slow client a bounded queue. When it is full, drop or merge updates, or disconnect it.
- With several servers, a message must reach clients on the others: use a shared channel such as Redis or a broker.

## 2. The event loop

JavaScript runs [each job to completion](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model) before the next one starts. Therefore:

- One slow calculation, a huge `JSON.parse` or a bad regular expression stops **every** user of that process ([Node.js guide](https://nodejs.org/learn/asynchronous-work/dont-block-the-event-loop)). Limit input size, split the work, or move it to a worker thread or a queue. Monitor event loop delay.
- `await` in a loop runs things one by one. `Promise.all` on a thousand items starts them all at once. Use a limit, such as ten at a time.
- Every promise needs an owner that handles its failure.
- Single-threaded does not mean free of races: anything can change during an `await`.

## 3. Races

The pattern is always the same: read, decide, write, while someone else does it too.

```text
A reads stock = 1      B reads stock = 1
A sells, writes 0      B sells, writes 0      two sold, one existed
```

In order of preference:

1. **One atomic statement**: `UPDATE item SET stock = stock - 1 WHERE id = ? AND stock > 0`, then check that one row changed.
2. **A constraint**: a unique index refuses the second booking whatever the code does.
3. **A version check**: `... WHERE id = ? AND version = ?`. If no row changed, reload and tell the user.
4. **A row lock** in a short transaction ([postgresql](postgresql.md) section 3).
5. **A distributed lock**, last, with the limits in [redis](redis.md) section 6.

A disabled button is not protection. Two clicks, two tabs or a retry still send two requests: use an idempotency key.

## 4. Prove it

- Start 50 identical requests at the same moment and check the final state, not the responses. Repeat it, since a race may appear once in a hundred runs.
- Cut the connection during a stream and confirm that nothing is lost or doubled.
- Use your language's race detector where one exists (for example `go test -race`).
