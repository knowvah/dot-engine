# T2: parser symbols, `print` per kind, layout warning

## Context

`grammar.y:attrstmt` sets `sym->print` on every symbol the **root's own** body
lists, for graph, node and edge statements. The port records it for graph
attributes only (`Graph.printGraphAttrs`). `setattr` also warns about `layout`
in a subgraph, which the port does not.

## Task

1. Record `print` for node and edge defaults too: two optional root-only sets
   on `Graph` beside `printGraphAttrs`. Skip `key` in an edge statement for
   `print` only; the rest of its handling is #379's.
2. Move `declareGraphAttr` out of `builder.ts` into `graph-attr-syms.ts` as
   the port of `setattr`'s graph branches. In the update branch on a
   subgraph, warn for `layout` with `agwarningf` and C's text.
3. Move the snapshot and seeding code of `processSubgraph` into one function
   there, `agmakeattrs`. The snapshot is taken when the subgraph opens and the
   seeding runs after its first body; keep that order. `agsubg` in
   `src/model/cgraph-ops.ts` must **not** call it (AD-6).
4. Registry row `lib/cgraph/attr.c#setattr#agwarningf#1` in
   `test/corpus/failure-sites.json`: class `mirror`, the real port site, and a
   `test: <path>` note.

`src/render/json.ts` parses the port's own xdot text again (`parseDecoded`).
A `-Tjson` render must print the warning no more often than native does.

## Write-set

`src/parser/builder.ts` (499 lines; it shrinks),
`src/parser/graph-attr-syms.ts`, `src/model/graph.ts`,
`test/corpus/failure-sites.json`, `src/parser/layout-attr-warning.test.ts`
(new), parser tests. `src/render/json.ts` only if the second parse repeats the
warning.

## Read-set

[../decisions.md](../decisions.md) AD-1, AD-6, AD-7; `lib/cgraph/attr.c:165-187`,
`:232-311`; `lib/cgraph/grammar.y:290-392`; `.agent-notes/issue-242.md`,
`issue-258.md`.

## Interface output (T3, T4)

```ts
printNodeAttrs?: Set<string>; // Graph, root only; node [...] in the root's body
printEdgeAttrs?: Set<string>; // Graph, root only; edge [...] in the root's body
hasLocalGraphSym(g: Graph, key: string): boolean; // unchanged
```

## Acceptance (Given/When/Then)

- Given x17 (`layout` set twice in a subgraph, then in the root), when parsed,
  then the warning prints twice and stderr equals native in dot, xdot and json.
- Given y18 (the root sets `layout` first, the subgraph once), then no warning.
- Given y19, then the warning is the first line of stderr.
- Given `node [a=1]` in the root and `node [b=1]` in a subgraph, then only `a`
  is in `printNodeAttrs`.
- Given the 1320 corpus inputs, when base and head models are compared with
  `plans/issue-258-reopened-subgraph/harness/model-reach.mjs`, then no model
  differs.

Quality bar: TDD; parser tests green. Observability: N/A, no new observable
operations. Rollback: reversible. Commit:
`fix(T2): warn when a subgraph updates its layout attribute`.
