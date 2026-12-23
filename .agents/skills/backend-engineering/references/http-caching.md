# HTTP caching

How to make responses fast without showing someone old or private data. From [RFC 9111](https://www.rfc-editor.org/rfc/rfc9111), read on 2026-12-23. Application caches are in [redis](redis.md).

## 1. Decide per response

| Response | Header | Why |
| :--- | :--- | :--- |
| File with a content hash in its name | `Cache-Control: public, max-age=31536000, immutable` | A new version has a new name |
| HTML page, same for everyone | `Cache-Control: no-cache` plus an `ETag` | Always checked, usually answered with a small 304 |
| Public API data that may be slightly old | `Cache-Control: public, max-age=60, stale-while-revalidate=300` | Fast, with a stated limit on age |
| Anything about one user | `Cache-Control: private, no-cache` | Never in a shared cache |
| Secrets, tokens, bank details | `Cache-Control: no-store` | Never written anywhere |

Always send a `Cache-Control` header. Without one, a cache may guess a lifetime by itself.

## 2. Words that mislead

- **`no-cache` allows storing.** It requires a check with the server before each reuse. **`no-store`** forbids storing.
- **`private`** means only the user's own browser may store it. **`s-maxage`** sets another lifetime for shared caches such as a CDN.
- **`immutable`** ([RFC 8246](https://www.rfc-editor.org/rfc/rfc8246)) promises no change during the lifetime. Use it only with versioned names.
- **`stale-while-revalidate`** ([RFC 5861](https://www.rfc-editor.org/rfc/rfc5861)) serves the old copy while a new one is fetched. Support differs between browsers and CDNs.

## 3. Validation

The server sends an `ETag`. The client returns it in `If-None-Match`, and the server answers `304 Not Modified` without a body. This saves transfer, not necessarily server work: calculate the tag cheaply, for example from a version column. The same tag in `If-Match` prevents lost updates, because the server refuses a change based on an old version (412).

## 4. The cache key

A cache reuses a response for the same method and address. If the response also depends on a header, list it in `Vary`, for example `Vary: Accept-Encoding`. Two failures to know:

- **Leak**: the response depends on a cookie, and the shared cache does not know it. One user sees another's page. A shared cache must not reuse the answer to a request with an `Authorization` header unless the response explicitly allows it, but cookies have no such protection.
- **Poisoning**: an input that changes the response (a header, an unusual parameter) is missing from the key, so an attacker's version is served to everyone.

## 5. Changing your mind

You cannot recall a copy in someone's browser. So use short lifetimes for fixed addresses, long ones only for versioned names. A CDN can be purged, but test the purge before you need it. Deploy new files before the HTML that refers to them, and keep the old files for a while, because open pages still ask for them.

## 6. Check it

```sh
curl -sI https://example.com/page | grep -iE 'cache-control|etag|vary|age|x-cache'
```

- [ ] Request twice: the second is served from cache, or answered 304, as designed
- [ ] Sign in as two users behind the CDN: neither ever sees the other's data
- [ ] Deploy a change: an already open page and a new one both work
