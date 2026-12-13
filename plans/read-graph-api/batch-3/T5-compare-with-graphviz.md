# T5: compare with Graphviz

**Task:** check the reader against the output T1 saved from real Graphviz.

**Writes:** `test/read-graph/oracle.test.ts`, `plans/read-graph-api/known-differences.md`

**Reads:** `test/read-graph/expected.json`;
[known differences](../decisions.md#known-differences-from-c)

**How**

- For each case, parse `dot`, read it, and compare names, HTML flags, attributes,
  positions and edge ends. Ignore attribute order.
- Before comparing, drop empty values from both sides. Decision 2 makes "unset" and
  `""` look different here, and T3 already tests an explicit `""`.
- The repeated `key` case is a named exception. Assert what the port does today **and**
  that it differs from C, so fixing the parser makes this test fail and someone removes
  the exception.
- `CLAUDE.md` wants a comparison for every excluded case. Write
  `known-differences.md` with the input, C's result, ours and the cause, and link to it
  from the journal.

**Done when**

- Given every saved case but that one, the reader matches C.
- Given a wrong value edited into `expected.json` by hand, the test fails and names the
  case. Undo the edit.
- **If any other case differs: stop and report it.** Do not add a second exception.

**Quality bar:** batch gates pass; the test needs no Graphviz build.
**Observability:** N/A, no new observable operations.
**Rollback:** reversible.
**Commit:** `test(T5): compare the read API with graphviz`
