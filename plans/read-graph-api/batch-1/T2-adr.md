# T2: ADR-0007

**Task:** record the decision to publish a read-only view of a parsed graph.

**Writes:** `docs/adr/0007-read-graph-api.md`

**Reads:** [decisions.md](../decisions.md); [contract.md](../contract.md);
`docs/adr/0005-byte-faithful-input.md` for the house style

**Content**

- **Status:** `Proposed`, with today's date. The maintainer accepts it on review. It
  names no oracle, so ADR-0006 stays the one that does.
- **Context:** a caller that wants the parsed data, not a drawing, has no supported way
  to get it. The model classes are private, and `outEdges()` scans every edge on each
  call, so a loop over all nodes is quadratic.
- **Decision:** the types and behavior in the contract.
- **Rejected:** publishing `Graph`, `Node` and `Edge`, which freezes the internals of a C
  port; emitting JSON and parsing it again, which needs a second large copy in memory.
- **Consequences:** additive, so a minor release; removing it later needs a major one;
  names are not unique; unset attributes are absent where C gives `""`; a read after
  `render(g, 'dot')` sees layout values.

**Done when**

- A reader who has not seen this brief can tell what was decided and why.
- Every behavior in the contract that differs from C is listed.

**Quality bar:** batch gates pass.
**Observability:** N/A, documentation only.
**Rollback:** reversible.
**Commit:** `docs(T2): propose ADR-0007, a read API for parsed graphs`
