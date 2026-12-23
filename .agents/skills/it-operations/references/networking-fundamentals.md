# Networking fundamentals

What an engineer needs to design an address plan, choose timeouts and find out why a connection fails. Protocol facts are from the RFCs linked below, read on 2026-12-23. Segmentation and access policy are in the [skill](../SKILL.md) section 4.

## 1. Find the failing layer

Work from the bottom up and stop at the first failure. Commands are for Linux; run them from the machine that has the problem.

| Question | Check | Typical cause |
| :--- | :--- | :--- |
| Is there an address and a route? | `ip addr`, `ip route` | DHCP, wrong subnet or gateway |
| Does the name resolve, to the right address? | `dig name`, then `dig @resolver name` | Stale cache, split DNS, missing record |
| Does the port answer? | `nc -vz host port` | **Refused**: host reached, nothing listening. **Timeout**: usually a firewall or routing drop |
| Does TLS succeed? | `openssl s_client -connect host:443 -servername host` | Expired or incomplete certificate chain, wrong name, wrong clock |
| Does the application answer? | `curl -v`, server logs | Proxy, virtual host, authentication |
| Do small requests work and large ones hang? | `ping -M do -s 1472 host` | MTU mismatch, often in a VPN |

A failed ping alone proves little, because many networks block ICMP. If the cause is unclear, capture on both ends with `tcpdump` and compare. Captures can contain personal data and credentials: get permission, filter tightly, and delete them afterwards.

## 2. Addresses

- Private IPv4 ranges: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` ([RFC 1918](https://www.rfc-editor.org/rfc/rfc1918)). `100.64.0.0/10` is reserved for carrier-grade NAT ([RFC 6598](https://www.rfc-editor.org/rfc/rfc6598)).
- A `/24` has 256 addresses, and each step in prefix length halves or doubles that. Cloud providers reserve several per subnet.
- Plan ranges that do not overlap across offices, clouds, VPNs and container networks. Overlap is painful to fix later. Leave room to grow.
- Support IPv6 deliberately: a firewall that covers only IPv4 leaves the other door open.

## 3. DNS

- A change is visible only when caches expire. Lower the TTL at least one old TTL **before** a migration and raise it afterwards.
- "Does not exist" is cached too ([RFC 2308](https://www.rfc-editor.org/rfc/rfc2308)). Create the record before anyone looks it up.
- Remove records that point to deleted cloud resources: someone else can claim the target and serve content under your name.

## 4. Connections

- A new HTTPS connection costs round trips for TCP and TLS before the first byte, so reuse connections and place services near their users.
- The side that closes first keeps the connection in TIME-WAIT for twice the maximum segment lifetime ([RFC 9293](https://www.rfc-editor.org/rfc/rfc9293)). Many short connections can use up ports: pool them.
- Set connect, read and total timeouts on every client. Make idle timeouts shorter on the client than on the load balancer, or the client will reuse a connection that is already closed.
- HTTP/3 runs over QUIC on UDP ([RFC 9114](https://www.rfc-editor.org/rfc/rfc9114)). Allow UDP 443, and keep HTTP/2 as a fallback.

## 5. HTTP and TLS

- GET, HEAD, PUT and DELETE are idempotent; POST is not. Clients should not automatically retry a non-idempotent request unless they know it is safe ([RFC 9110](https://www.rfc-editor.org/rfc/rfc9110)). Use an idempotency key.
- TLS 1.3 early data (0-RTT) is not forward secret and can be replayed ([RFC 8446](https://www.rfc-editor.org/rfc/rfc8446)). Never accept it for a request that changes something.
- HSTS tells browsers to use HTTPS only ([RFC 6797](https://www.rfc-editor.org/rfc/rfc6797)). Start with a short `max-age`, because a mistake lasts as long as that value.
- Automate certificate renewal, and alert on expiry separately from the automation.
- Behind a proxy, trust `X-Forwarded-For` only from proxies you control.
