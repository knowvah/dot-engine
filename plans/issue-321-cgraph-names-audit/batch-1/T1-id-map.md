# T1: the id map

## Context

`StmtProcessor` holds an anonymous-id counter and a map of `%` graph names.
Nodes, edges, API objects and layout-made nodes do not use them. C keeps both
in `g->clos`, for every kind.

## Task

1. New `src/model/id-map.ts`: class `IdMap`, the port of `id.c` and `imap.c`.
   Tag its methods with the C functions they stand for.
2. `Graph` gets `ids: IdMap` on the root (like `subgSeqCounter`: other graphs
   leave theirs alone). An anonymous root takes the first id when it is made,
   for the parser and `createGraph` alike.
3. Move `anonCounter`, `localGraphIds`, `localGraphId`, `nextAnonId` and
   `advanceAnonId` out of `StmtProcessor`. `buildFromAst` clears the local
   names when the parse ends (`endgraph`).
4. `cgraph-ops.ts`: `agnode` and `agsubg` record a new `%` name; a nameless
   node takes its `%<id>` from the map, not from its sequence number.

A root whose own name starts with `%` records that name's text (existing rule
in `buildFromAst`; probes in `plans/issue-194-percent-anon-names/harness`).

## Write-set

`src/model/id-map.ts` (new), `src/model/graph.ts`, `src/model/cgraph-ops.ts`,
`src/parser/builder.ts`, their tests.

## Read-set

[../decisions.md](../decisions.md) AD-2, AD-6; `lib/cgraph/id.c:43-170`;
`lib/cgraph/imap.c:84-183`; `src/parser/builder.ts:105-200, 260-310, 415-459`;
callers of `new Graph(` and `agnode(` under `src/layout/`.

## Interface output (T3, T4, T5)

```ts
class IdMap {
  nextAnonId(): number;                       // 2*counter+1, advances
  /** null when not recorded and !create. `name` starts with '%'. */
  localId(kind: AttrKind, name: string, create: boolean): number | null;
  holds(kind: AttrKind, name: string): boolean;
  clearLocalNames(): void;
}
```

## Acceptance (Given/When/Then)

- Given #194's probes, when rendered on base and head, then no output differs.
- Given `createGraph({name:'G'})` and subgraphs `%a`, `%b`, when asked, then
  the map holds both names with ids 1 and 3, and after a parse it holds none.
- Given a parsed graph with a node `%<id>`, when layout code makes a nameless
  node, then its name is new in the root.
- Given the same `%x` as a node, a subgraph and an edge key, then each kind has
  its own id.
- Given the smoke ids, when base and head are compared, then nothing changes.

Quality bar: TDD; typecheck, parser and model tests green; no function over the
complexity limits (`builder.ts` is 459 lines, limit 500, and must shrink).
Observability: N/A, no new observable operations. Rollback: reversible.
Commit: `refactor(T1): keep cgraph's id map on the root graph`.
