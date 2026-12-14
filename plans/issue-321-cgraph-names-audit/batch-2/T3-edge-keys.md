# T3: edge keys and the edge lookup (#379)

## Context

The parser makes every edge with an empty name, stores `key` as an attribute,
and takes an anonymous id even for a keyed edge. Its strict lookup ignores keys
and direction.

## Task

1. New `src/parser/edge-index.ts`: `agedge` as AD-3 states it. Move
   `strictKey` and `strictEdges` into it. A keyless new edge takes an anonymous
   id; a keyed one takes none, unless the key starts with `%`.
2. `bindattrs`: an edge `key` is never bound, in an edge statement or in
   `edge [...]`. The last `key` of a statement wins (k12). `SymNames` must not
   record it either; its comment about html `<key>` goes.
3. `newedge`: when the edge found runs the other way and is not a loop, swap
   the two syntax ports before `mkport` (p01, k09). Attributes apply after the
   ports, on a found edge as on a new one.
4. When no edge comes back, skip ports and attributes (k06, k07).
5. `Edge.name` holds the key (AD-4). Remove `nonDefaultKey`, the `key` filter in
   `edgeEntries` and the prefix test in `edgeKey` (`obj-record.ts`); remove
   `EDGE_KEY` uses that nothing needs. `serialize()` prints the key.

## Write-set

`src/parser/edge-index.ts` (new), `src/parser/builder.ts`,
`src/parser/graph-attr-syms.ts`, `src/parser/index.ts`,
`src/render/dot/obj-record.ts`, `src/model/cgraph-ops.ts` (`EDGE_KEY`), tests.

## Read-set

[../decisions.md](../decisions.md) AD-3, AD-4; `lib/cgraph/grammar.y:297-345,
449-566`; `lib/cgraph/edge.c:agedge`, `ok_to_make_edge`, `subedge`;
`src/parser/builder.ts` (`connectEndpoints`, `applySyntaxPorts`);
`src/render/json.ts:200-260` (pairs edges by tail, head and order).

## Interface input

`IdMap` (T1); `EdgeStmt` (T2).

## Acceptance (Given/When/Then)

- Given #379's input (k03), when parsed, then there are two edges; the first has
  name `k` and `z=2`, and no edge has a `key` attribute.
- Given every k probe and p01, when rendered, then each format equals native.
- Given the controls k14, k18, p02, p03 and p04, then they stay at 0.
- Given `addEdge(g, a, b, '%k')`, when written as dot, then the key prints as in
  `harness/api/api-names.dot.out`.
- Given `dot-x06-key`, `dot-y03`, `dot-y15-edgedefkey` and `dot-w05` in #320's
  harness, when rendered, then dot equals native, and json does too where the
  `key` attribute was the only difference.

Quality bar: TDD; typecheck, parser and render tests green; no slowdown of
`parse` on a keyless graph. Observability: N/A, no new observable operations.
Rollback: reversible. Commit: `fix(T3): look edges up by key as agedge does`.
