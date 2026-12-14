<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions: issue #377

## Auto-confirmed (unattended)

No person confirmed these; each names what was rejected and the evidence.

### AD-1: Port collapse_rankset in C's order too

- **Context:** C's `collapse_rankset` (`rank.c:181-215`) (1) unions the subgraph's nodes,
  (2) joins the result to `GD_minset` or `GD_maxset`, (3) for `source` and `sink`, sets the
  kind on `GD_minset` or `GD_maxset` itself. `rank.ts:collapseRankset` does (2) before (1)
  and skips (3).
- **Why it belongs here:** the new warning prints `agnameof(GD_minset(g))`, the leader of
  the union. `ufUnion` keeps its first argument's leader, so the order decides the name.
  `digraph { {rank=source; a; b} {rank=sink; c} {rank=sink; b; c} b -> d -> e }`: native
  names `a`, the port with the check alone names `c`. "Output and stderr equal native"
  cannot hold without it. The kind of the leader also feeds `slen`, the function's result.
- **Decision:** port all three steps in C's order. This also closes the `collapse_rankset`
  line that #376 put on #333.
- **Evidence:** 900 generated graphs against native: the base differs on 70, the check alone
  on 28 and **1 graph that equalled native on the base no longer does**
  (`harness/probes/leader-clusterrank-global.gv`), the check with C's order on 14 and none
  regressed.
- **Rejected:** the check alone (wrong name, one regression); the order without the kind
  (half of one function, and #333 would open it again).

### AD-2: ufUnion does not change

`UF_union` (`common/utils.c:115-140`) compares `ND_id`, and the port always keeps `u`. This
looks like the cause of the wrong name and is not: nothing in dot assigns `ND_id`, so the
comparison is always `0 > 0` and C keeps `u` too (grep of the carried tree; an earlier
note, `.agent-notes/decomp-ufunion-id-faithfulness.md`, found the same).

### AD-3: The min/max edge functions move to a new file

- **Context:** `src/layout/dot/rank.ts` is 515 lines. The complexity hook blocks an edit that
  makes a file over 500 lines longer, and the port adds about 10.
- **Decision:** `src/layout/dot/rank-minmax.ts` takes `minmaxEdgesReverse`, `minmaxEdges`,
  `nOutEdge0`, `nInEdge0`, `mmEdges2CheckMax`, `mmEdges2CheckMin` and `minmaxEdges2` as they
  are. `rank.ts` imports the two it calls; only `rank.ts` and `rank.branch.test.ts` use any of
  them. The rank-set kinds (`SINKRANK`, `SOURCERANK`) first came from `rank.ts`, an import cycle;
  since the review they are in `rank-kinds.ts`, which both files read, and `rank.ts` exports them
  as before. `collapseRankset` stays in `rank.ts`, which then has room.
- **Rejected:** growing `rank.ts` (blocked); a re-export from `rank.ts` (nothing needs it);
  moving `collapseRankset` as well (a larger diff with no gain).

### AD-4: The 2745 test of init_rank

`ns-mincross-diagnostics.test.ts` uses 2745 to print `trouble in init_rank`. 2745 now lays
out. The case becomes "2745 warns and does not reach `init_rank`'s report". The report's
format stays covered by the 1213-1 case, which lists real names and `%0`.

### AD-5: Render-skip rosters

As #376 did ([AD-5 there](../issue-376-rankset-before-clusters/decisions.md#ad-5-render-skip-rosters)):
1328 and 2745 leave `RENDER_SKIP_SURVEYED` and `RENDER_SKIP_ADMITTED`, and a new
`RENDERS_AGAIN` entry for #377 accepts `oracle-error` (before the maintainer's next full
survey) or `conformant` (after it). `parity.json` is not edited.

### AD-6: Commit type `fix`

`fix(dot): keep a first and last rank set on the first rank`. Layouts change for graphs with
such a set, and a hang ends. No API change.

## Planning evidence

Prototype on `083616b2` against the carried oracle, 2026-12-12:

| Check | Result |
|---|---|
| 1328 and 2745 in svg, json, plain, cmapx, xdot, dot | stdout and stderr equal to native; on the base stderr differs in all and stdout in all but cmapx |
| `harness/probes/` (12 graphs), plain and xdot | equal to native, stderr included; `kind-sink.gv` was changed after this run and checked in plain (4 lines differ on the base and with the check alone, 0 with C's order) |
| #376's `harness/hang/` (4 graphs) | the base reaches the cap on all four; the prototype ends and equals native |
| `port-fuzz.mjs`, 900 graphs | differing graphs 70 to 14, 0 regressed, 0 hang |
| `bytediff.ts` on `targeted-ids.txt`, `dot`, 5 formats | 45 jobs, 10 diffs: all of 1328 and 2745; 0 capped |
| Full unit suite | 1 red test, the 2745 case of AD-4 |
| Typecheck | exit 0 |

The targeted ids are 9 of the 10 applicable corpus inputs whose text sets `rank` to `min`,
`source`, `max` or `sink`. The tenth, 2621, sets `newrank=true`, so `dot2Rank` ranks it and
neither function runs. Other engines do not rank.

## Found on the way

One of the 14 graphs left has a set of this kind, prints the right warning, and then loses an
edge (`lost a c edge`), on the base too. It is not diagnosed and not part of this mission; T3
adds it to the probes named on #333.

## Operational readiness

- **Observability:** N/A, no new observable operation.
- **Rollback:** Reversible: revert the commit; no data or API change.
- **Scale:** one comparison per ranked graph or cluster.
- **Failure mode:** a changed layout on a graph with two or more rank sets of one side.
  Detected by gates 5 and 6, the fuzz, and the maintainer's full bytediff.
- **Compatibility:** a graph of this kind prints a warning instead of an error.
