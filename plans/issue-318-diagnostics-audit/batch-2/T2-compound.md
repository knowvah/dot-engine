# T2: dotgen/compound.c diagnostics (#217, #285)

## Context

C `makeCompoundEdge` (`~/git/graphviz-16.1.2/lib/dotgen/compound.c:270-420`)
and `getCluster` (`:81-93`) print seven diagnostics; the port prints none.
The port's `makeCompoundEdge` (`src/layout/dot/compound.ts:260-271`) is
restructured: `resolveCluster` (`:202-204`) returns null silently,
`isCompoundEdgeEligible` returns early on `spl.size > 1` silently, and
`clipEnds` (`:243-254`) decides head/tail clipping without C's
`inBoxf(ND_coord(head))` warning branches.

| C | Text | Probe | Native |
|---|---|---|---|
| `getCluster` :90 | `cluster named %s not found` | `dot-c285-cluster-not-found`, `dot-c285-ltail-not-found` | 1 line each |
| `makeCompoundEdge` :282 | `%s -> %s: spline size > 1 not supported` | none found | — |
| :310 | `%s -> %s: head not inside head cluster %s` | `dot-c217-head-not-inside`; corpus `graphs-b145` | 1 line |
| :320 | `%s -> %s: tail is inside head cluster %s` | `dot-c217-tail-inside-head` | 1 line |
| :368 | `%s -> %s: tail not inside tail cluster %s` | `dot-c217-tail-not-inside` | 1 line |
| :378 | `%s -> %s: head is inside tail cluster %s` | `dot-c217-head-inside-tail` | 1 line |
| `boxIntersectf` :65 | `segment [(%.5g, %.5g),(%.5g,%.5g)] does not intersect box ll=(%.5g,%.5g),ur=(%.5g,%.5g)` then `assert(0)` | none found | — |

Note the third `%s` is `agget(e, "lhead")` (the attribute text), not the
cluster's name; and `getCluster` runs for both `lhead` and `ltail` before the
`!lt && !lh` return, so the not-found warning prints even when the other is
unset. Two `boxIntersectf` copies exist (`compound-clip.ts:208`,
`compound-geom.ts:257`); find which is live, port the message there, and
journal the other (remove it only if it has no caller: grep first).

## Task

Port all seven sites and the branches around them. `%.5g` needs C's `%g`
formatting (find an existing port helper, e.g. grep `formatG` / `%g` in
`src/common`). For :282 and :65 with no reaching input, unit-test the branch
directly with C's text. Keep the port's behaviour after `assert(0)` (journal
what it is).

## Write-set

`src/layout/dot/compound.ts`, `src/layout/dot/compound-clip.ts`,
`src/layout/dot/compound-geom.ts`, their `*.test.ts`, new sibling helpers,
`test/helpers/` stderr helper.

## Read-set

`compound.c:40-95,270-420`; `src/layout/dot/compound.ts:195-290`;
[../harness/native/](../harness/native/) `dot-c217-*`, `dot-c285-*`.

## Acceptance criteria

- Given each `dot-c217-*` / `dot-c285-*` probe, when the port renders it with
  dot, then stderr equals the native file and `-Tdot` stdout is unchanged from
  the base.
- Given an edge whose spline list has two beziers and `lhead` set, when
  `makeCompoundEdge` runs, then it prints C's `spline size > 1` line and leaves
  the spline unchanged.
- Given `graphs-b145` (corpus), when rendered, then the `head not inside head
  cluster` line equals native's.

## Observability / rollback

N/A — stderr text. Reversible.
