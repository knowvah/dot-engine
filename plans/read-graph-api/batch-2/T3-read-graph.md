# T3: build readGraph

**Task:** implement the contract, tests first.

**Writes:** `src/api/read-graph.ts`, `src/api/read-graph.test.ts`

**Reads:** [contract.md](../contract.md), all of it; [decisions 1 to 4](../decisions.md);
`src/common/attr-get.ts:13-31`; `src/common/html-string.ts`; `src/api/edge-ops.ts:1-25`;
`src/model/node.ts:60-72` (the snapshot); `src/layout/neato/init-dim.ts:29-33` (the
pattern **not** to reuse)

**How**

- Number the nodes once, with a `Map` from node to index, when the reader is created.
- Keep the position rule in one small pure function with its own table of tests.
- Browser-safe: no Node built-ins. Imports end in `.js`. No `any`.
- A hook blocks functions over 30 lines and files over 500, and counts a long
  `describe` callback as one function. Keep test blocks short.

**Done when**

- Given `node [x=1]; a [x=""]; b`, `a` has `x` as `""` and `b` has `x` as `1`.
- Given `a; node [x=1]; b`, `a` has no `x`.
- Given nodes `<b>` and `"b"`, both have the name `b`, only one has `htmlName`, their
  indices differ, and no string returned anywhere contains U+0001.
- Given each `pos` form in decision 4, the position matches; `inf,1`, `nan,1`, `0x1,2`,
  `abc`, `""` and no `pos` all give `null`.
- Given two edges between the same nodes and a self-loop, all appear in creation order
  with the right node indices.
- Given `null`, `undefined` or a string, it throws `TypeError` `ERR_INVALID_ARG_TYPE`.
- Given a graph from `createGraph`, nodes, edges and attributes are all readable.
- Given `render(g, 'dot')`, the same reader then returns a position for every node.
- Calling `nodes()` twice gives equal results, and views collected in an array stay
  correct.

**Quality bar:** batch gates pass; at least 90% line, branch and function coverage of the
new file.
**Observability:** N/A, no new observable operations.
**Rollback:** reversible before release; see [decisions.md](../decisions.md#rollback).
**Commit:** `feat(T3): add readGraph, a read-only view of a parsed graph`
