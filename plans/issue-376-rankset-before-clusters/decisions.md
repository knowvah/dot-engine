<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions: issue #376

## Auto-confirmed (unattended)

No person confirmed these; each names what was rejected and the evidence.

### AD-1: The two functions live in a new file

- **Context:** `src/layout/dot/rank.ts` is 527 lines. The complexity hook blocks any
  edit that makes a file over 500 lines longer, and the port adds about 15.
- **Decision:** `src/layout/dot/rank-collapse.ts` holds `collapseSetsPass` (C's
  `collapse_sets_`) and `collapseSets`. `rank.ts` drops its `collapseSets` and imports
  the new one for `dot1Rank`. The import cycle is between function bodies only, as
  between `rank.ts` and `rank-dot2.ts` today.
- **Name:** `collapseSetsPass`, because a trailing underscore is not used in the port.
  Its `@see` names `collapse_sets_`.
- **Rejected:** growing `rank.ts` (blocked); moving the whole collapse family (a larger
  diff with no gain); trimming comments in `rank.ts` to make room.

### AD-2: No behaviour change in the callees

`collapseCluster`, `collapseRankset`, `nodeInduce` and `markClusterNode` stay as they
are: the MR does not touch them, and the prototype equals native without it. The
"already in a rankset" warning in `markClusterNode` stays, because the C keeps it.

### AD-3: A new trigger for the layout-abort tests

- **Context:** `node-in-box-pad.test.ts` (36 cases), `conc.test.ts` and
  `edge-in-box.test.ts` use variants of 2825 and 1581 as layouts that stop before
  `GD_bb` is set. Those graphs now lay out completely, in native and in the port.
- **Decision:** use `nodesep=100000000`. `create_aux_edges` then reports
  `Edge length ... larger than maximum` and `dot_position` returns
  (`position.c:110-140, 250-300`) before `set_aspect`, the same state: `GD_bb` is
  `0,0,0,0`, y is the rank, x is the mincross order. Inputs are in `harness/abort/`.
- **References:** native 16.1.1 (`harness/abort/regen.sh`). It is the last version
  whose `dot` command still renders after a layout error; 16.1.2 and later write
  nothing (the render skip, #299, ruled not ported). The old refs came from 16.1.0 and
  16.1.1 for the same reason.
- **Evidence:** the prototype's xdot and cmapx equal 16.1.1 byte for byte on all five
  pad variants, and G is drawn in the same formats as before (near: svg and cmapx;
  touch and near-pad: all; far and near-pad0: none). svg differs in the header only.
- **Rejected:** deleting the tests (they are the only native check of the device pad);
  setting `bb` by hand only (the file already does that, without a native reference);
  editing the #141 harness (`plans/` is kept as it was).

### AD-4: 2760: verdict only

- **Question:** does this mission take 2760 out of quarantine?
- **Decision:** no. The journal says that it can leave, with the evidence, and a comment
  on #357 says so. `enumerate.ts`, the manifest and its totals stay.
- **Why:** the issue asks for the verdict. Admission changes the corpus totals and adds a
  row to every walk, and #357 already owns the next admission round.
- **Evidence:** carried 16.1.3 exits 0 on 2760, and the prototype equals it in all six
  formats. Pristine 16.1.3 still dies on a signal. 1308_1 stays `malformed`: native
  still exits 1 on its syntax error.
- **Rejected:** admitting it here (`enumerate.ts` says to drop an `oracle-crash` entry at
  an oracle bump; this is easy to do later and would widen this mission).

### AD-5: Render-skip rosters

- **Context:** `known-divergences-examples.test.ts` requires 1581 and 2825 to be
  `oracle-error` in `parity.json`, and 2761 and 2761_1 to be so or absent. Native
  renders all four now. The next full survey, which the maintainer runs, will move them.
- **Decision:** follow the #314 precedent in that file: a roster of these four whose
  verdict may be `oracle-error` (before the survey) or `conformant` (after it). They
  leave the render-skip rosters and the doc's id tables. `parity.json` is not edited.
- **Not moved:** 1328 and 2745 also render now, but the port follows them in #377.

### AD-6: Commit type `fix`

`fix(dot): collapse rank sets before clusters`: layouts change for graphs with a node
in both. semantic-release makes it a patch release.

## Planning evidence

Prototype of AD-1's change on `78c28b5f`, against the carried oracle, 2026-12-12:

| Check | Result |
|---|---|
| 13 rows, svg and json; nine of them also plain, cmapx, xdot, dot | stdout equal to native; stderr equal except 1308_1 (native adds its syntax error, on the base too) |
| json of 1581, 2759, 2759_1 | 2 or 3 values missing on one cluster (`bb`, `_draw_`, `_ldraw_`): #231, open, there on the base for 2759 and 2759_1 |
| The MR's two graphs, and both with the rank set first | `-Tplain` equal to native |
| `harness/warning-fuzz.mjs`, 1500 graphs | pristine 16.1.3: 111 warn, 9 die on a signal. Carried: 0 warn, 2 die (see below) |
| `targeted-ids.txt`, svg and json, base against head | 18 of 19 ids identical; 2621 stopped unfinished after about 11 minutes of CPU, so not checked |
| Unit tests, run by directory on the prototype (all of `src/layout`, `src/gvc`, `src/common`, `src/render`, `src/model`, `src/parser`, `src/api`, `test/corpus`, `test/golden`, `test/tools`) | red only as listed in T1. `test/docs` could not run there: the copy had no `docs-site` |
| Goldens (gate 3's 253 tests) | green |

**#225:** affected. Its repro (`dot-c225-anon-rankset`) no longer warns, in native or
in the port. No graph of the fuzz reaches the warning, so its text needs a direct test
of `markClusterNode` (T2).

### Found on the way

Two fuzz graphs crash native with SIGBUS, pristine and carried alike, and make the port
throw. Both set `newrank=true`, which does not use `collapse_sets`:

```
digraph G{newrank=true;c->c;subgraph cluster_0{b->d;b->d;}subgraph s1{subgraph s0{a->e;}c;d;}subgraph cluster_1{subgraph s3{subgraph cluster_1{f->d;c;}{rank=max;d;f}}a->f;subgraph cluster_0{c;}}{rank=same;c;b}}
digraph G{newrank=true;d->d;subgraph s3{subgraph cluster_3{subgraph cluster_2{a->c;a->e;}e->c;subgraph cluster_1{c->c;}}}a->a;}
```

Not part of this mission: a native crash has no reference. T4 reports them to the
maintainer in the final message; no issue is filed from here.

## Operational readiness

- **Observability:** N/A, no new observable operation.
- **Rollback:** revert the commit; no data or API change. Reversible in the repository
  only: a push to `main` publishes the `fix` to npm (`.github/workflows/release.yml`),
  and a published version cannot be taken back. Found at T4: do not merge this without
  #377 (next line but one).
- **Scale:** `collapse_sets` walks the subgraph tree twice. The walk is linear in the
  number of subgraphs and does no other work the second time.
- **Failure mode:** a changed layout on a graph with no node in both. Detected by gates
  5 and 6 and by the maintainer's full bytediff before the merge. Found at T4: a graph
  with one node in both a first-rank and a last-rank set can hang the port. Some hang on
  the base too; two generated graphs hang on the head only. #377 ports the fix; the graphs
  are in `harness/hang/`.
- **Compatibility:** layouts change, on purpose, only where a node is in both a cluster
  and a later rank set. No published function changes.

## Baseline

`78c28b5f`, 2026-12-12: clean tree; `npm run typecheck` exit 0; `npm test` exit 0
(663 files, 17209 tests). The load was 100 to 340 from other sessions.
