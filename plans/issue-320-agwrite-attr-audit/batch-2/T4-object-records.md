# T4: node and edge records

## Context

`write_nondefault_attrs` prints each attribute whose record value differs from
the writing scope's default. The port follows that for input attributes
(`objInputParts`) but treats computed ones separately: `echoAttr` ignores the
default, and neither prints an empty value under a later default. `node` and
`edge` default statements ignore `write_dict`'s skip, ports fall back to a
default the edge never had, and `writeNodeTest` never asks
`not_default_attrs`.

## Task

1. In `write-back.ts`, pure functions give the values stored on a node and on
   an edge (positions, sizes, label points, `rects`, non-empty draw strings).
   `attachNode`, `attachEdge` and `attachDraws` set exactly these.
2. New `src/render/dot/obj-record.ts`: the record (own values and creation
   defaults, stored values on top) compared with a defaults map. It replaces
   `objInputParts`, `computedPart`, `echoAttr`, the `COMPUTED_*` sets and the
   part methods in `agwrite.ts`. `tailport` and `headport` are left out, as C
   leaves them out.
3. `write_edge_name`: `key` prints first, before the sorted entries (AD-5).
4. `portSuffix` reads the edge's own value only.
5. `writeNodeTest`: not yet written here, and no edges in this scope or a
   value that differs from the **root's** default. Read the root defaults once
   per `serialize`, and test for edges first.
6. `writeDict` for `node` and `edge` uses T3's skip rule with
   `printNodeAttrs` and `printEdgeAttrs`. The synthesized root `label="\N"`
   stays.

Keep the `clustnode` skip and the `edgesDone` logic as they are.

## Write-set

`src/render/dot/obj-record.ts` (new), `src/render/dot/agwrite.ts`, `attrs.ts`,
`write-back.ts`, `graph-dict.ts`, their tests,
`src/render/dot/obj-record.test.ts` (new).

## Read-set

[../decisions.md](../decisions.md) AD-2, AD-3, AD-5; `lib/cgraph/write.c:432-448`,
`:467-660`; `lib/common/output.c:254-414`;
`plugin/core/gvrender_core_dot.c:237-278`; `.agent-notes/issue-149.md`.

## Interface input

`DictEntry` (T1); `printNodeAttrs`, `printEdgeAttrs` (T2); the skip rule (T3).

## Acceptance (Given/When/Then)

- Given x24, then an edge's `lp` equal to the `edge` default is not printed.
- Given y01, then an object older than a default prints `lp=""`, `rects=""`.
- Given x05, then `a -> b` written before `edge [headport=n]` has no port, and
  `c -> d` after it has.
- Given x06 and y03, then `key` is first; y15 keeps its 1 line.
- Given x07, then a node whose values all equal the root defaults has no
  statement of its own; given x08 (no edges), then it has.
- Given x01, x04 and y06, then an empty default under an equal root one is
  left out, and under a subgraph's is printed.
- Given `addEdge(g, t, h, 'ab1')` from the API, then the edge prints
  `key=ab1`, as C prints an edge's name.

A test per branch, expected text from native. Quality bar: TDD; typecheck and
render tests green; no file over 500 lines that was not before.
Observability: N/A, no new observable operations. Rollback: reversible.
Commit: `fix(T4): compare node and edge records as write.c does`.
