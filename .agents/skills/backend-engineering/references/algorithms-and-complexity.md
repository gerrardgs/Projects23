# Data structures and algorithmic cost

Choosing a structure that stays fast when the data grows. This supports rule [01](../../../rules/01-core-principles.md) section 6: pick a sensible algorithm from the start, and optimise further only with a measurement. Definitions: [NIST Dictionary of Algorithms and Data Structures](https://xlinux.nist.gov/dads/).

## 1. What growth means

| Cost | From 1,000 to 1,000,000 items | Typical source |
| :--- | :--- | :--- |
| O(1) | same | hash lookup |
| O(log n) | about 2 times | binary search, B-tree index |
| O(n) | 1,000 times | one pass |
| O(n log n) | about 2,000 times | sorting |
| O(n²) | 1,000,000 times | a loop inside a loop over the same data |
| O(2ⁿ) | not computable | trying every subset |

Big-O ignores constants, so a simple array often beats a clever structure for small n. State the largest n you expect, then decide. Hash tables are constant time on average, provided the hash spreads keys well ([Java HashMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html) says so explicitly), and do not promise an order in every language.

## 2. Choose by the operation you repeat

| You repeatedly need to | Use |
| :--- | :--- |
| Look up, deduplicate, count, group | hash map or set |
| Read by position, or everything in order | array or list |
| Take the smallest or largest, or the top k | heap (priority queue): O(log n) per push and pop, O(n) to build |
| Add and remove at both ends | deque, not a list with `pop(0)` |
| Search in sorted data, or find ranges | sorted array with binary search, balanced tree, database index |
| Complete a prefix | trie, or a sorted index |
| Test membership in a huge set cheaply | Bloom filter (may say yes wrongly, never no wrongly) |
| Merge groups and ask "same group?" | union-find |
| Keep recent items within a limit | LRU cache |

## 3. Recognise the problem

| Shape | Approach |
| :--- | :--- |
| Shortest path, equal steps | breadth-first search |
| Shortest path, non-negative weights | Dijkstra |
| Order tasks by dependency, detect cycles | topological sort |
| Best contiguous range | sliding window or prefix sums |
| Overlapping subproblems | dynamic programming or memoisation |
| Locally best choice provably leads to the best whole | greedy, with the proof stated |
| Schedule, route or pack under constraints | a solver library, not home-made search |

## 4. In real code

- The common quadratic bugs: `list.contains` or `find` inside a loop, string concatenation in a loop, a query per row, sorting inside a loop.
- Use the standard library's sort and search. Know whether the sort is stable; [Python's is](https://docs.python.org/3/howto/sorting.html).
- Recursion on user-controlled depth can exhaust the stack: use a loop with an explicit stack, or limit the depth.
- Memory is a cost too. Stream large inputs instead of loading them.
- Input chosen by an attacker finds the worst case: catastrophic regular expressions, deep nesting, hash collisions. Limit size and time at the boundary ([06-security](../../../rules/06-security.md) section 3).
- Test at the expected maximum size, and at 0, 1 and 2 items.
