# Iorek Forges

**[Live demo](https://iorekforges.mattsheehan.dev/)**

Daily, self-contained demos of new AI papers and of conventions for coding agents. Each demo lives in its own folder and is meant to be opened and clicked.

## Demos

- [2026-11-09 — Goldfish spec review](demos/2026-11-09-goldfish-spec-review/) — Northwind Billing is about to hand a coding agent a spec for CSV export on the invoices page. Goldfish reviewers read only that spec: a comprehension check, an antagonistic pass, and a go or no-go on whether the files and signatures are unambiguous.
- [2026-11-06 — Agent skills, progressive disclosure](demos/2026-11-06-agent-skills-progressive-disclosure/) — Northwind Platform's coding agent has twelve skills installed, and a dump would paste every body on every turn. Progressive disclosure keeps the name and description in context, and opens a SKILL.md only when the request matches.
- [2026-11-05 — Semantic cache, tenant gate](demos/2026-11-05-semantic-cache-tenant-isolation/) — Northwind's support gateway reuses a cached answer when two questions look alike. Without a hard tenant filter, Acme's password reset can be served to Globex.
- [2026-11-04 — Rules after compaction](demos/2026-11-04-compaction-rule-compliance/) — An ops agent may email only @northwind.example. After a scripted compact, it CCs an outside vendor unless the rule is pinned again.
- [2026-11-03 — WebMCP storefront](demos/2026-11-03-webmcp-storefront/) — A shop registers catalog and cart tools on the page. One agent calls them, and a DOM scraper breaks when the classes change.
- [2026-11-02 — Nestor, nested sparsity](demos/2026-11-02-nestor-nested-sparsity/) — Tokens pick a few attention columns, and each column has its own experts. Toy routers, causal masks, and stored-versus-used counters.
- [2026-11-01 — Structured Outputs Playground](demos/2026-11-01-structured-outputs-playground/) — Step through a schema mask that blocks illegal JSON tokens, next to a draft that breaks.
- [2026-10-31 — RAG Retrieval Visualizer](demos/2026-10-31-rag-retrieval-visualizer/) — Chunk a clinic handbook and see which passage BM25 and a hashed embedding return for a help-desk question.

## New demos

Every new demo must be a static, browser-runnable folder under `demos/` with an `index.html` entry point and relative asset paths. The landing page is generated from those folders. See [CONTRIBUTING.md](CONTRIBUTING.md).

