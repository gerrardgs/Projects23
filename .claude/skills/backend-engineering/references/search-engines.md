# Elasticsearch and OpenSearch

Running full-text search as a second store beside your database. Facts are from the [Elastic documentation](https://www.elastic.co/docs), read on 2026-12-23. [OpenSearch](https://opensearch.org/) began as a fork of the last Apache 2.0 version and shares the concepts; check its own documentation for limits and APIs.

**First ask whether you need it.** PostgreSQL full-text search with a GIN index serves many sites. Choose a search engine for relevance tuning, facets, many languages, typo tolerance or very large text collections. For search by meaning, see [rag-systems](../../rag-systems/SKILL.md).

**Licence.** OpenSearch is Apache 2.0. Elasticsearch's free source is offered under Elastic License 2.0, SSPL 1.0 or, since 2024, AGPLv3 ([FAQ](https://www.elastic.co/pricing/faq/licensing)).

## 1. It is a copy, not the source of truth

- The database stays authoritative. Feed the index through an outbox or change data capture, not a second write in the request.
- Be able to rebuild the whole index from the source, and practise it.
- Indexed documents become searchable after a refresh, about a second by default ([near real time](https://www.elastic.co/docs/manage-data/data-store/near-real-time-search)). After a user saves something, show it from the database.
- Apply access control to the search itself. Filtering results in the interface leaks through counts and suggestions.

## 2. Mapping

- `text` is analysed into terms, for full-text search. `keyword` is kept whole, for filters, sorting and aggregations. Many fields need both, as a multi-field.
- Define mappings explicitly. You cannot change the type of an existing field: create a new index, reindex, and switch an **alias**. Always query through an alias.
- Uncontrolled dynamic fields cause a mapping explosion. The default limit is [1,000 fields](https://www.elastic.co/docs/troubleshoot/elasticsearch/mapping-explosion) per index. Set `dynamic: strict`, or store free-form keys in one flattened field.
- Choose the analyser for the language, and test it on real words, names and product codes. Index and query must normally use compatible analysis.

## 3. Queries

- Put yes-or-no conditions in **filter** context: no scoring, and frequently used filters are cached. Keep **query** context for what should affect ranking.
- `from` and `size` stop at 10,000 hits by default. Go deeper with `search_after` and a point in time; Elastic [no longer recommends scroll](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/paginate-search-results) for this.
- Judge relevance with a fixed list of real queries and the results people expect, scored before and after each change. Do not tune on one example.
- Never pass user input to `query_string` or scripts. Set timeouts and a maximum page size.

## 4. Shards and operation

- Elastic's guide: aim for [10 to 50 GB per shard](https://www.elastic.co/docs/deploy-manage/production-guidance/optimize-performance/size-shards) and fewer than 200 million documents. Too many small shards destabilise a cluster; too large ones recover slowly.
- For logs and other time-based data, use data streams with a lifecycle policy that rolls over and deletes. Deleting whole indices is cheap; deleting documents is not.
- Keep at least one replica, and take snapshots. A replica does not protect against a mistaken delete.
- Never expose the cluster to the internet. Turn on authentication and TLS, and give each application a role limited to its indices.
- Watch heap pressure, rejected requests, unassigned shards, indexing lag behind the source, and slow queries.
