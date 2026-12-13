<!-- SPDX-License-Identifier: EPL-2.0 -->

# T1: keep a set that is first and last on the first rank

**Agent:** inline. **Depends on:** nothing.
**Commit:** `fix(T1): keep a first and last rank set on the first rank`

## Context

When a `min`/`source` set and a `max`/`sink` set share a node, or a `rank=same` joins them,
the union-find has one set, and `minset` and `maxset` have the same leader. `minmaxEdges2`
then adds an edge from every sink of the graph to that set and from that set to every source:
a cycle after `acyclic` has run. Network simplex cannot rank it.

## Write-set

| File | Change |
|---|---|
| `src/layout/dot/rank-minmax.test.ts` | new, written first |
| `src/layout/dot/rank-minmax.ts` | new: the seven functions of [AD-3](../decisions.md#ad-3-the-minmax-edge-functions-move-to-a-new-file), then the check |
| `src/layout/dot/rank.ts` | drop those functions, import two; `collapseRankset` in C's order |
| `src/layout/dot/rank.branch.test.ts` | import path of the moved functions; new `collapseRankset` cases |
| `src/layout/dot/ns-mincross-diagnostics.test.ts` | the 2745 case ([AD-4](../decisions.md#ad-4-the-2745-test-of-init_rank)) and its comment |
| `docs/process-statics.md` | line 62: the `rank.ts` line numbers that read `clType` |

## Read-set

- The C ranges in the README
- `src/layout/dot/rank.ts:153-195` and `:355-415`; `src/layout/dot/rank-collapse.ts`
- `src/layout/dot/rank-collapse.test.ts` (how a native `-Tplain` reference is written)
- `test/helpers/stderr.ts` (`renderStderr`, `captureAgerr`)
- `harness/probes/*.gv`

## Steps

1. Move the seven functions without a change. Gates 1 and 2 stay green.
2. Write the tests of the acceptance criteria and see them fail. Take references from the
   carried oracle and say so in the file header.
3. `minmaxEdges`: after the two `ufFind` lines and before the edges are reversed, if `minset`
   is set and is the same node as `maxset`, call
   `agwarningf` with `<name> is constrained to both the first and last rank, using the first`
   and set `maxset` to `undefined`. Carry the C's comment.
   `agwarningf` is in `src/common/agerr.js` and adds the newline itself.
4. `collapseRankset` in C's order ([AD-1](../decisions.md#ad-1-port-collapse_rankset-in-cs-order-too)):
   first the unions with `first`, then `collapseRanksetMinMax`, then the kind on
   `g.info.minset` for `SOURCERANK` and on `g.info.maxset` for `SINKRANK`. The kind goes on
   `minset` as it is, not on `ufFind(minset)`, as C does.
5. `ufUnion` stays as it is ([AD-2](../decisions.md#ad-2-ufunion-does-not-change)).

## Interface contract (consumed by `rank.ts`)

```ts
/** @see lib/dotgen/rank.c:minmax_edges, returns [slenX, slenY] */
export function minmaxEdges(g: Graph): [number, number];
/** @see lib/dotgen/rank.c:minmax_edges2 */
export function minmaxEdges2(g: Graph, slen: [number, number]): boolean;
```

## Tests that turn red

Only `ns-mincross-diagnostics.test.ts`, `lists every node with in-edges left, by name (2745)`,
which this task rewrites. Any other is stop condition 3.

## Acceptance criteria

- Given each of the five graphs of `test_2745_min_and_max` (`mr-*.gv`), when rendered as plain,
  then stdout and stderr equal native, the nodes of the set share one y, and `b`, `d`, `e` go
  down in that order.
- Given 2745's graph, when rendered, then stderr is exactly
  `Warning: 00 is constrained to both the first and last rank, using the first\n`.
- Given `leader-two-sinks.gv` and `leader-clusterrank-global.gv`, when rendered as plain, then
  stdout equals native and the warning names `a` and `b`.
- Given `kind-source.gv` and `kind-sink.gv`, when rendered as plain, then stdout equals native:
  the earlier `min` (`max`) set takes the kind of the later `source` (`sink`) set.
- Given `disjoint.gv` and `newrank.gv`, when rendered, then no warning is printed and stdout
  equals native.

Also one unit case on `minmaxEdges`: one node as `minset` and `maxset` with an out-edge and an
in-edge. `maxset` is cleared, the out-edge is kept, the in-edge is reversed, and the second
value of the result is 0. Each `harness/hang/` graph of #376 that only the check lets end needs
no test of its own: a hang would stop the suite, and T3 runs all four.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the commit.

## Quality bar

Gates 1 and 2 green. Every function has its `@see`. `rank.ts` is under 500 lines.
