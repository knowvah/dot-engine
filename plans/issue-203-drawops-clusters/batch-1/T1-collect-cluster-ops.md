# T1: collect cluster draw ops in paint order

## Context

`collectGraphOps` (`src/render/xdot-public.ts:105-111`) visits the root's
attrs, the nodes and the edges of the re-parsed xdot graph, and never its
subgraphs. [AD-1](../decisions.md) (declared attrs only, via `seededAttrs`)
and [AD-2](../decisions.md) (depth-first, root → subgraphs → nodes → edges)
fix it. [AD-3](../decisions.md) removes the stale limitation text. Native
strings for the tests are in `../harness/native/<probe>.<engine>.xdot`.

## Task

1. Write `src/render/xdot-public.clusters.test.ts` first (red on the base),
   with the SPDX header and a header comment citing #203 and
   `lib/common/emit.c:emit_clusters`. Each test parses the probe's DOT source,
   calls `getDrawOps`, and compares against `parseXDot(<native string>).ops`
   for the strings copied from `../harness/native/`. Name the strings as
   constants with their source file and line.
2. `collectGraphOps`: after the root's attrs, recurse over `subgraphs.values()`
   depth-first. For each subgraph, append the ops of each `XDOT_DRAW_ATTRS` key
   it holds that is not in its `seededAttrs`, then recurse into its children.
   Then nodes, then edges, as now. Keep functions under the complexity hook's
   limits (a helper such as `appendSubgraphOps(g, out)` is fine). Add
   `@see lib/common/emit.c:emit_clusters` (order) and
   `@see lib/cgraph/write.c:write_dict` (why seeded keys are not the
   subgraph's own).
3. Module JSDoc: delete the KNOWN LIMITATION paragraph (lines 14-24). Function
   JSDoc: change "(graph → node → edge)" to name clusters (AD-2 wording).
4. `src/render/xdot-public.test.ts`: fix the header comment (edge ops and
   custom colours are emitted). Add one test that `digraph { a [color=red];
   a -> b }` on dot gives the ops of native's `_draw_` and `_hdraw_` for the
   edge, and a `pen_color` `#ff0000` for `a`. Capture native's strings for this
   input with the oracle (see the README's oracle line) and paste them in.
5. Run `bash plans/issue-203-drawops-clusters/harness/compare-drawops.sh` and
   journal the count (expect 24/24 SAME).
6. Run `npx vitest run src/render src/gvc/rerender.test.ts` and fix any test
   that pinned the old count, with native xdot as evidence (push-forward rule).

## Write-set

`src/render/xdot-public.ts`, `src/render/xdot-public.clusters.test.ts` (new),
`src/render/xdot-public.test.ts`, `src/gvc/rerender.test.ts` (only to correct
a test that pinned the old count),
`plans/issue-203-drawops-clusters/decision-journal.md`.

## Read-set

`src/render/xdot-public.ts`, `src/model/graph.ts:85-130` (`attrs`,
`graphDefaultsSnapshot`, `seededAttrs`), `src/render/xdot-public.test.ts`,
`src/gvc/rerender.test.ts:308-322,519-528`,
`~/git/sseely/graphviz-carried-1612/lib/common/emit.c:3459-3470,3600-3606,3721-3742,3870-3882`,
`../harness/native/*.xdot`, [decisions.md](../decisions.md).

## Acceptance criteria

- Given `digraph { subgraph cluster_1 { 1 } }` on `dot` and on `osage`, when
  `getDrawOps` runs, then it returns 10 ops. The ops of native's cluster
  `_draw_` (`c 7 -#000000 p 4 8 8 8 60 78 60 78 8` on dot,
  `… p 4 0 0 0 40 58 40 58 0` on osage) follow the root's 3 background ops and
  come before node `1`'s ops.
- Given `c203-nested` on `dot`, then the cluster ops come in the order
  `cluster_a`, `cluster_b`, `cluster_c`, after the root's `_draw_` and
  `_ldraw_`. The root background polygon (`P 4 0 0 0 243.2 238 243.2 238 0`)
  occurs exactly once, although `subgraph s` inherits it.
- Given `c203-nested` on `neato`, then only `cluster_c`'s ops are added
  (neato does not draw the nested clusters) and the background occurs once.
  Given `c203-issue` on `circo` or `twopi`, then the stream is the base's
  8 ops.
- Given `c203-filled` on `dot`, then the cluster contributes
  `c 7 -#ff0000 C 7 -#add8e6 P 4 8 8 8 156.8 78 156.8 78 8` (pen, fill,
  filled polygon) and its `_ldraw_` text `F`. Given `c203-clusterattr` on
  `dot`, then both `cluster_x` (`cluster=false`) and `plain` (`cluster=true`)
  contribute their frame, as native draws both.
- Given `compare-drawops.sh` on the working tree, then it prints `SAME 24/24`.

## Quality bar

Exact-value assertions (`toEqual` on op arrays parsed from native strings).
Complexity limits per the hook. Typecheck clean. No `any`. Red first: journal
how many of the new tests fail on the base.

## Observability requirements

N/A: no new observable operations, warnings or errors.

## Rollback notes

Reversible: revert the commit.

## Commit

`fix(T1): collect cluster draw ops in getdrawops in paint order`
