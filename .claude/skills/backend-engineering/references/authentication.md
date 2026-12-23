# Authentication: choosing and building sign-in

Which mechanism fits, and the mistakes that turn it into a breach. Written from the standards linked below, read on 2026-12-23. The baseline controls are in [security-hardening](../../security-hardening/SKILL.md); this page explains the choices.

**First choice: do not build it.** Use a maintained library or an identity provider. Build only the parts that connect it to your application.

## 1. Four different questions

| Question | Name | Typical answer |
| :--- | :--- | :--- |
| Who is this? | Authentication | Passkey, password plus second factor, external provider |
| Is it still the same person on the next request? | Session | Session cookie, or a short-lived token |
| May they do this, to this record? | Authorisation | A server-side check on every request |
| May this other application act for them? | Delegation | OAuth 2.0 |

Most serious bugs are in the third row: the user is signed in, and the server never checks that the record is theirs.

## 2. Session cookie or token?

| | Server-side session | Self-contained token (JWT) |
| :--- | :--- | :--- |
| Revoke at once | Yes, delete it | No, valid until it expires unless you add a lookup |
| Server state | A store such as Redis or the database | None, until you need revocation |
| Good for | A web application with its own backend | Calls between services; APIs used by several clients |

**Default for a web application: a server-side session in a cookie** set `Secure; HttpOnly; SameSite=Lax`. Do not choose a JWT "to scale" before a session lookup is a measured problem.

Session rules ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)): a random identifier from a secure generator; a **new one after sign-in** and after any change of privilege; an idle and an absolute timeout; sign-out that deletes it on the server. `SameSite` helps against CSRF but [does not replace a proper defence](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html): use your framework's CSRF protection.

## 3. If you use JWTs

From [RFC 8725](https://www.rfc-editor.org/rfc/rfc8725):

- Fix the accepted algorithm in your code. Never take it from the token: attackers have changed it to `none`, or from RS256 to HS256.
- Check the signature, issuer, audience and expiry, every time.
- A signed JWT is readable by anyone who holds it. Put no secret in it.
- Keep access tokens short-lived, and keep refresh tokens revocable.
- In a browser, do not keep tokens in `localStorage`: any injected script can read them.

## 4. "Sign in with ..." and OAuth

OAuth 2.0 delegates access. **OpenID Connect** adds identity on top. An access token alone does not prove who signed in; use the ID token and validate it.

Current rules ([RFC 9700](https://www.rfc-editor.org/rfc/rfc9700)):

- Use the authorisation code flow with **PKCE**. It is required for public clients (mobile, single-page) and recommended for the rest.
- Do not use the implicit flow for new work. The password grant must not be used.
- Register exact redirect addresses, without wildcards.
- Refresh tokens of public clients must be bound to the client or rotated on every use.
- Link accounts by the provider's stable subject identifier, not by email address. Link by email only when both sides verified it.

For companies, single sign-on uses OpenID Connect or SAML. Plan account removal as well as sign-in: when someone leaves, their access must end (SCIM or a scheduled check).

## 5. Passwords, if you must

- Store with [Argon2id](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), at least 19 MiB of memory, 2 iterations and 1 degree of parallelism, and raise it as hardware allows.
- [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html): at least 15 characters when the password is the only factor, at least 8 with a second one. Check against known breached passwords. No forced mixtures of character types and no periodic change, unless there is evidence of compromise.
- Allow paste and password managers. Limit attempts per account and per source.
- Answer the same way, in the same time, whether or not the account exists.
- **Reset** ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)): a random, single-use, expiring token, stored hashed. End other sessions afterwards and notify the owner.

**[Passkeys](https://passkeys.dev/docs/intro/what-are-passkeys/)** resist phishing, because the browser uses them only on the right site and the server stores just a public key. Offer them first, and design recovery with the same care: a weak recovery path is the real strength of the account.

## 6. Tests worth writing

- [ ] User A cannot read or change user B's record, through every endpoint
- [ ] The session identifier changes at sign-in and stops working after sign-out
- [ ] A token with another algorithm, issuer, audience or an old date is refused
- [ ] A reset link works once and not after it expires
- [ ] Unknown and known accounts get the same response
- [ ] Repeated failures are slowed down, without letting a stranger lock someone out for good
