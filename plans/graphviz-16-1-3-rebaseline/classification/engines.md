<!-- SPDX-License-Identifier: EPL-2.0 -->
# T13b — engine classification (16.1.2 carried → 16.1.3 carried)

Engines circo, fdp, neato, osage, patchwork, sfdp, twopi: engine (xdot) walks, json/map/plain walks, attribution, oracle errors.
G1–G5 are T13a's groups ([dot.md](dot.md)); G5 has no engine rows (its ids are survey oracle-errors, never in an engine roster).

| group | issue | C change | ids | direction |
|---|---|---|---|---|
| G1 pagination saturation | #358 | `f9c0849b3`, `9602a6669` `lib/common/emit.c:init_job_pagination` | 2783, 2784: leave every engine roster (all 28 walk tables) | worsening (coverage) |
| G2 byte-faithful input | port commit on main `678646ad` | none | 1367 joins every roster (sfdp engine diverged, sfdp json accepted, attribution-sfdp + drift-exonerated); share-Latin1, windows-Latin1 json accepted → conformant ×7; graphs-b56 plain accepted → pass ×6 | improvement |
| G3 native cwd | registry staleness: #314 (`228aa13f`) | none | 1879, 2619, 2821_0, 2821_1, 2821_2 join every roster (1879: fdp port-error ×4 tables, #354; sfdp engine diverged, json/map accepted, attribution-sfdp + drift-exonerated) | improvement / new rows |
| G4 admitted inputs | registry staleness: #298 (`700b7765`) | none | 2762, 2762_1, 2764, 2764_1, 2870_3 join every roster, all pass/conformant | neutral (new rows) |
| G6 fdp `ND_id` order | #362 | `eb0eda57c` (upstream 2879) `lib/fdpgen/layout.c:deriveGraph`, `:genPorts` | engine 1652, 2108, 2371, 2475_2 nondet → pass; 2475_1 nondet → diverged (+ attribution drift-exonerated); json 2108, 2475_2, share-b124 nondet → conformant, tree-doc-infosrc-plugins nondet → accepted | improvement (8 rows), exposure (2475_1 engine + attribution: now a stable drift divergence) |
| G7 mapc `is_a_cluster` | port commit on main `dafe3e59` (#303) | none | 2717 fdp engine diverged → pass, json diverged → conformant, plain diverged → pass, attribution not-cleared → left | improvement |
| G8 sgd coincident-node nan | port commit on main `f4cc4c1e` (#208) | none | 2556 sfdp engine diverged → pass, json accepted → conformant, attribution not-cleared → left | improvement |
| G9 attribution staleness | registry staleness: #297 (`4c7df5d9`) | none | json fdp 2621, 2768, 2768_1, 2768_2, 2769, 2769_1, 2769_2; json sfdp 1453, 2239, 2521, 2765, 2765_1, 700813, graphs-ports, linux.x86-html2_dot, linux.x86-ports_dot, nshare-html2_dot, nshare-ports_dot, share-shells, windows-shells; map fdp 2621; map sfdp linux.x86-html2_dot, nshare-html2_dot: diverged → accepted | relabel (no output change) |
| G10 native variance | native variance (no issue) | none | neato tree-graphs-undirected-ngk10_4 engine pass → nondet, json conformant → nondet; sfdp json linux.x86-neatosplines_neato conformant → nondet; twopi engine graphs-arrows, graphs-arrowsize, graphs-newarrows, windows-newarrows nondet → diverged, macosx-arrows_dot, nshare-arrows_dot diverged → nondet (attribution mirrors all 6); twopi json graphs-arrows, graphs-arrowsize, linux.x86-arrows_dot accepted → nondet, share-newarrows nondet → accepted | neutral (probe coin flip) |
| G11 cap edge | native variance in run time (no issue) | none | circo graphs-b103 engine pass → oracle-error, oracle-errors + native-crash; fdp 1652 json oracle-error → conformant, map conformant → oracle-error | neutral (timing) |
| G12 stale diff row | none (T12 load casualty, resolved before commit) | none | attribution-sfdp tree-share-examples-world drift-exonerated → harness-error (committed `e424bafc`: drift-exonerated, unchanged) | none |

Counts per issue (rows over the 39 engine tables): #358 56 (G1) · port commit on main `678646ad` 49 (G2) · registry staleness #314 141 (G3) · registry staleness #298 140 (G4) · #362 10 (G6) · port commit on main `dafe3e59` (#303) 4 (G7) · port commit on main `f4cc4c1e` (#208) 3 (G8) · attribution staleness #297 23 (G9) · native variance 19 (G10) · cap edge 4 (G11) · stale diff row 1 (G12) · NEW 0 · total 450.

## Row accounting

Every row of the 39 tables lands in exactly one group (`$BASE/T13b/account.mjs`, which fails on an unassigned or doubly
assigned row; 450 rows).

| table | rows | G1 | G2 | G3 | G4 | G6 | G7 | G8 | G9 | G10 | G11 | G12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `parity-circo.tsv` | 14 | 2 | 1 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| `parity-fdp.tsv` | 19 | 2 | 1 | 5 | 5 | 5 | 1 | 0 | 0 | 0 | 0 | 0 |
| `parity-neato.tsv` | 14 | 2 | 1 | 5 | 5 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| `parity-osage.tsv` | 13 | 2 | 1 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `parity-patchwork.tsv` | 13 | 2 | 1 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `parity-sfdp.tsv` | 14 | 2 | 1 | 5 | 5 | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| `parity-twopi.tsv` | 19 | 2 | 1 | 5 | 5 | 0 | 0 | 0 | 0 | 6 | 0 | 0 |
| `json-parity-circo.tsv` | 15 | 2 | 3 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `json-parity-fdp.tsv` | 28 | 2 | 3 | 5 | 5 | 4 | 1 | 0 | 7 | 0 | 1 | 0 |
| `json-parity-neato.tsv` | 16 | 2 | 3 | 5 | 5 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| `json-parity-osage.tsv` | 15 | 2 | 3 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `json-parity-patchwork.tsv` | 15 | 2 | 3 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `json-parity-sfdp.tsv` | 30 | 2 | 3 | 5 | 5 | 0 | 0 | 1 | 13 | 1 | 0 | 0 |
| `json-parity-twopi.tsv` | 19 | 2 | 3 | 5 | 5 | 0 | 0 | 0 | 0 | 4 | 0 | 0 |
| `map-parity-circo.tsv` | 13 | 2 | 1 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `map-parity-fdp.tsv` | 15 | 2 | 1 | 5 | 5 | 0 | 0 | 0 | 1 | 0 | 1 | 0 |
| `map-parity-neato.tsv` | 13 | 2 | 1 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `map-parity-osage.tsv` | 13 | 2 | 1 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `map-parity-patchwork.tsv` | 13 | 2 | 1 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `map-parity-sfdp.tsv` | 15 | 2 | 1 | 5 | 5 | 0 | 0 | 0 | 2 | 0 | 0 | 0 |
| `map-parity-twopi.tsv` | 13 | 2 | 1 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `plain-parity-circo.tsv` | 14 | 2 | 2 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `plain-parity-fdp.tsv` | 15 | 2 | 2 | 5 | 5 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| `plain-parity-neato.tsv` | 14 | 2 | 2 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `plain-parity-osage.tsv` | 14 | 2 | 2 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `plain-parity-patchwork.tsv` | 13 | 2 | 1 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `plain-parity-sfdp.tsv` | 14 | 2 | 2 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `plain-parity-twopi.tsv` | 14 | 2 | 2 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `attribution-fdp.tsv` | 2 | 0 | 0 | 0 | 0 | 1 | 1 | 0 | 0 | 0 | 0 | 0 |
| `attribution-neato.tsv` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `attribution-sfdp.tsv` | 4 | 0 | 1 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 1 |
| `attribution-twopi.tsv` | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 6 | 0 | 0 |
| `oracle-errors-circo.tsv` | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| `oracle-errors-fdp.tsv` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `oracle-errors-neato.tsv` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `oracle-errors-osage.tsv` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `oracle-errors-patchwork.tsv` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `oracle-errors-sfdp.tsv` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `oracle-errors-twopi.tsv` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| **total** | **450** | **56** | **49** | **141** | **140** | **10** | **4** | **3** | **23** | **19** | **4** | **1** |

## Method and baselines

- `src/` unchanged: AD-5 (T6 bundle equality); the walks ran at `e08b9daf`.
- Old registries: engine walks `4be61af2` (2026-11-25 17:10); json/map/plain rows walked at `e73720a7` (2026-11-25 09:18;
  `cd507609`/`7a8160b0` re-walked only load casualties and 2783); attribution `4c7df5d9` (2026-11-25 22:25, after both).
  `git log 4be61af2..e08b9daf -- src` lists 16 commits; three explain rows here (`678646ad`, `dafe3e59`, `f4cc4c1e`).
- Rosters: `engine-walk.ts:430-433` and every format walk take the survey's (`parity.json`) `conformant` ids, so every `- →` /
  `→ -` row follows T13a's survey verdict change of the same id.
- Oracle-nondeterminism verdicts come from a 4-draw probe (`oracle-nondeterminism.ts`: the cached draw plus
  `EXTRA_ORACLE_DRAWS` = 3), taken only when the port diverges from the cached draw. A row whose port diverges from every native
  variant flips between `diverged`/`accepted` and `oracle-nondeterministic` from walk to walk by chance.
- Native: `-K<engine> -T<format>`, cwd `~/git/graphviz-16.1.3/tests`, 16.1.2 carried (`/tmp/ghl1612-carried-all`) and 16.1.3
  carried (`/tmp/ghl1613-carried-all`), `config8` present in both (and `/tmp/ghl1613-all`; `/tmp/ghl1612-all` has none, unused).
  Runs per side: fdp ≥ 8, twopi 30, sfdp `linux.x86-neatosplines_neato` 38, neato 8; outputs and run scripts in `$BASE/T13b/`
  (`run1.sh`, `mkjobs.sh`, `distinct2.sh`, `out/`). Distinct counts strip only the version string. Every render exited 0.
  1932 renders in all (1920 carried, 12 pristine).

## G6 — #362 fdp `ND_id` order (improvement 8 rows, exposure 2 rows)

- **C change:** `eb0eda57c` "Gitlab: fixes #2879", `lib/fdpgen/layout.c:deriveGraph` (`:454`, `:489`) and `:genPorts` (`:618`).
- **Mechanism:** 16.1.2 oriented each derived edge and ordered a multi-edge's ports by comparing node *addresses*, which
  vary with the allocator from run to run, so the fdp layout of a graph with clusters or multi-edges varied; 16.1.3 compares
  `ND_id`, assigned in creation order (`ND_id(dn) = id++` in each `deriveGraph` loop), which is what the port already models
  with its creation-ordered `.id` (`src/layout/fdp/derive.ts:187`, `src/layout/fdp/ports.ts:109`).
- **Native runs (distinct outputs / runs):**

| id | format | 16.1.2 carried | 16.1.3 carried | old row → new row |
|---|---|---|---|---|
| 1652 | xdot | 5 / 8 (4:1:1:1:1) | 1 / 8 (the 16.1.2 majority) | nondet (nDraws 3) → pass |
| 2108 | xdot | 8 / 8 | 1 / 8 | nondet (4) → pass |
| 2108 | json | 8 / 8 | 1 / 8 | nondet (4) → conformant |
| 2371 | xdot | 7 / 8 | 1 / 8 (a 16.1.2 output seen 2×) | nondet (4) → pass |
| 2475_1 | xdot | 8 / 8 | 1 / 8 | nondet (4) → diverged |
| 2475_2 | xdot | 8 / 8 | 1 / 8 | nondet (4) → pass |
| 2475_2 | json | 8 / 8 | 1 / 8 | nondet (4) → conformant |
| share-b124 | json | 2 / 38 (37:1) | 1 / 38 (the 16.1.2 majority) | nondet (2) → conformant |
| share-b124 | xdot | 2 / 8 (7:1) | 1 / 8 | engine pass on both (no row) |
| tree-doc-infosrc-plugins | json | 4 / 8 | 1 / 8 (a 16.1.2 output seen 4×) | nondet (3) → accepted |
| tree-doc-infosrc-plugins | xdot | 4 / 8 | 1 / 8 | engine diverged on both (no row) |

- **Walk evidence:** old rows `oracle-nondeterministic` with `nDraws` 3–4 (1652 3, 2108 4, 2371 4, 2475_1 4, 2475_2 4; json
  tree-doc-infosrc-plugins 3, share-b124 2); new rows have no probe because the port now equals the cached draw (pass /
  conformant), except 2475_1 (engine diverged, 12131 diffs, first `cluster:%150189 … 16183.9 vs 16184.48`, a sub-point drift
  that T12 attribution exonerates) and json tree-doc-infosrc-plugins (diverged, exonerated in `attribution-fdp.json` at both
  `4c7df5d9` and `e424bafc`, so `accepted`; its engine row is diverged on both versions).
- **#362's question answered for these ids:** the port's creation-order `.id` matches 16.1.3's `ND_id` on every graph above
  (the walk passes against 16.1.3's single output). 2621 (named in #362) is deterministic on 16.1.3 too (json 2/2 runs, one
  output; 16.1.2 2/2 runs, two outputs); its engine row stays diverged (80517 diffs) on both versions.
- **Residual 16.1.3 fdp variance:** 1879 `-Tjson` gives two outputs in 2 runs on 16.1.3 (one line: cluster `bb`
  `2.0464e-12,1.0232e-12,…` vs `0,0,…`), so 16.1.3 fdp is not deterministic on every input; 1879 is a port-error (#354) either way.
- **Counterfactual (port held fixed):** the 16.1.2-era port (`git archive 4be61af2`, `$BASE/T13b/old-port/`) renders 2475_2
  byte-identical to today's port; with the walk's `compareXdot` (0.01) it passes against 16.1.3 run 1 and diverges against
  16.1.2 runs 1 and 2 (329682 / 332022 diffs). The flip is native.
- **Patch separation:** pristine 16.1.3 equals carried 16.1.3 on 2475_2, 2717 and tree-doc-infosrc-plugins `-Kfdp -Txdot`
  (4 pristine runs each, one output, the carried hash).
- **Example hunk** (`git -C ~/git/graphviz-16.1.3 show -w eb0eda57c`):

```
@@ -454 +454 @@ static graph_t *deriveGraph(graph_t *g, layout_info *infop) {
-      if (hd > tl)
+      if (ND_id(hd) > ND_id(tl))
@@ -489 +489 @@ static graph_t *deriveGraph(graph_t *g, layout_info *infop) {
-        if (dn > m)
+        if (ND_id(dn) > ND_id(m))
@@ -618 +618 @@ static int genPorts(node_t *n, erec *er, bport_t *pp, int idx, double bnd) {
-  if (n < other) {
+  if (ND_id(n) < ND_id(other)) {
```

## G7 — port commit on main `dafe3e59` (#303) (improvement, 4 rows)

- **Commit:** `dafe3e59` fix(fdp): decide mapc cluster-ness with is_a_cluster as 16.1.2 does (2026-12-03), after `4be61af2` and
  `e73720a7`, ancestor of `e08b9daf`. No C change.
- **Mechanism:** the port's `mapc` mapped an edge endpoint to a cluster only for a lowercase `cluster…` name, so 2717's
  `cluster_big_cats -> domestic_cats` (with `subgraph domestic_cats { cluster=true }`) drew an extra node `domestic_cats`; the
  port now applies `is_a_cluster` as 16.1.2's `mapc` (`51fe00a1a`) does and replaces the endpoint with the cluster.
- **Why it is the port, not native:** the old rows name the port's extra node (`plain [extra] domestic_cats/node:
  port=present native=<absent>`, json `node:domestic_cats[missing-object]`), and the old engine row's native bb height 290.12
  = 4.0294 × 72 is the 16.1.2 *majority* layout, which is 16.1.3's only layout. Native runs: xdot 16.1.2 2 outputs / 8 (6:2),
  16.1.3 1 / 8 (the 16.1.2 majority, byte-identical); json 2 / 8 (6:2) vs 1 / 8; plain 2 / 8 (3:5) vs 1 / 8 (equal to the 16.1.2
  variant with height 4.0294). So G6 also makes 2717 stable, but the verdict flip is `dafe3e59`.
- **Counterfactual:** the 4be61af2 port (`$BASE/T13b/old-port/`) diverges from 16.1.3 run 1 with the old row's exact first diff
  (119 diffs, `filled_polygon[3]: 251.27 vs 290.12`); today's port passes against 16.1.3 run 1 and against 6 of 8 16.1.2 runs
  (the other 2: `290.12 vs 279.64`, the 16.1.2 minority layout).
- **Attribution:** `2717` not-cleared at `4c7df5d9` → absent at `e424bafc` (now passes). T14: drop any 2717 entry.
- **Example hunk** (`git show dafe3e59 -- src/layout/fdp/cluster-edges.ts`):

```
-  if (n.name.startsWith('cluster')) return cmap.get(n.name) ?? null;
+  const g = cmap.get(n.name) ?? null;
+  if (g !== null && isACluster(g)) return g;
```

## G8 — port commit on main `f4cc4c1e` (#208) (improvement, 3 rows)

- **Commit:** `f4cc4c1e` fix(neato): give sgd's coincident-node nan layout as c does (2026-11-30), after `4be61af2`/`e73720a7`,
  ancestor of `e08b9daf`; it retired accepted divergence A6b (sfdp 2556) from `accepted-divergences-engines.json` and
  `accepted-divergences-json.json` (present at `e73720a7`, absent now). No C change.
- **Mechanism:** a coincident-node term divides by zero in C and the nan reaches every node; `compute_bb` keeps `INT_MAX`
  bounds because `fmin`/`fmax` skip nan; the port skipped the term and printed 0. Old engine row: `filled_polygon[3]: 0 vs
  -4294967294`; json maxDelta 4295000000 at `[graph]/bb[2]`.
- **Native:** byte-identical and deterministic on both versions: xdot 1 output / 8 runs each side, same hash; json likewise.
- **Attribution:** not-cleared → absent (now passes).
- **Example** (old engine row, `$BASE/old/corpus/parity-sfdp.jsonl`): `"status":"diverged",…"firstDiff":"[graph] _draw_
  [graph]/_draw_/op[2].filled_polygon[3]: 0 vs -4294967294"`; new row `"status":"pass"`.

## G9 — attribution staleness (relabel, 23 rows)

- **Mechanism:** fdp/sfdp json and map acceptance reads `attribution-<engine>.json` (`accepted-class.ts:classAcceptedIds`,
  class entries in `accepted-divergences-{json,map}.json`). The 16.1.2 json/map rows were walked at `e73720a7` (09:18), against
  the 16.1.1-era attribution (`generatedAt` 2026-11-13; none of these ids in it); #297 regenerated attribution at `4c7df5d9`
  (22:25) without re-walking json/map. The 16.1.3 walks read `e424bafc`'s attribution.
- **Evidence:** every id is drift-exonerated at `4c7df5d9` and at `e424bafc` and absent at `e73720a7` (`$BASE/T13b/attr-check.mjs`).
  Native: 2 runs per side, byte-identical across versions for every sfdp id (json, and cmapx for the two map ids) and for the
  fdp ids 2768, 2768_1, 2768_2, 2769, 2769_1, 2769_2; fdp 2621 json is two outputs on 16.1.2 and one on 16.1.3 (G6), but the row
  is diverged against every draw on both versions.
- **Example** (json fdp 2621, `attr-check.mjs`): `e73720a7 fdp 2621 -` · `4c7df5d9 fdp 2621 drift-exonerated` ·
  `e424bafc fdp 2621 drift-exonerated`.

## G10 — native variance (neutral, 19 rows)

- **Mechanism:** these native renders vary from run to run on both versions with the same set of outputs; the port matches at
  most one of them, so the 4-draw probe returns `oracle-nondeterministic` or a plain divergence (`diverged`/`accepted`) by
  chance. No 16.1.3 commit touches the code: neatogen has only `7f66b876d` (scope) and `35a38cebe` (bool); twopigen none. The
  native source of the variance (multi-edge spline selection: neato `13 -- 24` gets one or two beziers; twopi chooses whether
  `i->Z` or `Z->I` is the curved edge) was not traced, as it predates 16.1.3.
- **Native runs (distinct outputs / runs; every non-singleton output occurs on both versions):**

| id | engine | format | 16.1.2 carried | 16.1.3 carried | old → new |
|---|---|---|---|---|---|
| tree-graphs-undirected-ngk10_4 | neato | xdot | 3 / 8 (3:3:2) | 3 / 8 (1:5:2), same 3 | pass → nondet |
| tree-graphs-undirected-ngk10_4 | neato | json | 3 / 8 (1:5:2) | 3 / 8 (1:5:2), same 3 | conformant → nondet |
| linux.x86-neatosplines_neato | sfdp | json | 3 / 38 (34:3:1) | 3 / 38 (29:7:2), same 3 | conformant → nondet |
| linux.x86-neatosplines_neato | sfdp | xdot | 3 / 38 (30:7:1) | 3 / 38 (32:4:2), same 3 | nondet on both (no row) |
| graphs-arrows | twopi | xdot | 2 / 30 (25:5) | 2 / 30 (28:2), same 2 | nondet → diverged |
| graphs-arrows | twopi | json | 2 / 30 (22:8) | 3 / 30 (27:2:1), + 1 singleton | accepted → nondet |
| graphs-arrowsize | twopi | xdot | 3 / 30 (25:4:1) | 3 / 30 (21:6:3), same 3 | nondet → diverged |
| graphs-arrowsize | twopi | json | 2 / 30 (27:3) | 3 / 30 (25:4:1), + 1 singleton | accepted → nondet |
| graphs-newarrows | twopi | xdot | 3 / 30 (24:5:1) | 3 / 30 (27:2:1), same 3 | nondet → diverged |
| windows-newarrows | twopi | xdot | 2 / 30 (23:7) | 2 / 30 (26:4), same 2 | nondet → diverged |
| macosx-arrows_dot | twopi | xdot | 2 / 30 (27:3) | 2 / 30 (25:5), same 2 | diverged → nondet |
| nshare-arrows_dot | twopi | xdot | 2 / 30 (24:6) | 2 / 30 (28:2), same 2 | diverged → nondet |
| linux.x86-arrows_dot | twopi | json | 3 / 30 (24:5:1) | 3 / 30 (25:4:1), same 3 | accepted → nondet |
| share-newarrows | twopi | json | 2 / 30 (25:5) | 2 / 30 (24:6), same 2 | nondet → accepted |

- **Attribution-twopi:** the 6 twopi engine flips move ids in and out of the diverged set, so attribution follows: + graphs-arrows,
  graphs-arrowsize, graphs-newarrows, windows-newarrows; − macosx-arrows_dot, nshare-arrows_dot (all drift-exonerated where
  present). twopi json acceptance is per id (`accepted-divergences-json.json`, `engine: twopi`), not attribution.
- **Example** (twopi graphs-arrows `-Txdot`, 16.1.2 run 1 vs run 23; 16.1.3 shows both):

```
< i -> Z [_draw_="c 7 -#000000 B 4 289.55 46.09 289.55 101.63 289.55 224.16 289.55 270.78 ",
> i -> Z [_draw_="c 7 -#000000 B 7 313.93 31.58 315.67 33.45 317.14 35.54 318.19 37.86 355.19 119.49 …",
< Z -> I [_draw_="c 7 -#000000 B 7 297.2 306.09 315.04 347.89 355.19 459.08 318.19 540.71 …",
> Z -> I [_draw_="c 7 -#000000 B 4 289.55 307.5 289.55 353.82 289.55 476.33 289.55 532.15 ",
```

## G11 — cap edge (neutral, 4 rows)

- **Mechanism:** native run time sits within about 2× of the walk cap on both versions, so the render finishes or times out
  depending on load; native output is byte-identical across versions.
- **circo graphs-b103:** cap 3600 s; 16.1.2 walk passed at 2982 s (`oracleMs` 2981832), 16.1.3 walk ETIMEDOUT (`oracleMs`
  4428395) also on a quiet retry. `-Kcirco -Txdot` 16.1.2 vs 16.1.3 carried: rc 0 both, 1304240 bytes, `cmp` identical
  (`$BASE/T10-native/`). The oracle-error classifier (`oracle-error-classifier.ts`, 60/120/240 s escalation) only sees the walk's
  oracle-error rows and can never finish a 3000 s render, so it files `native-crash`, as it already does for circo 1652,
  graphs-b100, graphs-b104 and fdp 2646. T14: keep it as a capped id; the `native-crash` label is a misnomer, not a crash.
- **fdp 1652:** cap 300 s; native ~230 s (`-Tcmapx` 232/230 s, `cmp` identical, `$BASE/T11-native/`) and ~330 s for `-Txdot`
  (`native-timings` 330650 ms; here, 8 per side at load 5–90: 16.1.2 247–421 s, 16.1.3 247–457 s). 16.1.2: json oracle-error,
  map conformant; 16.1.3: the reverse. json now conformant also needs G6 (16.1.3's single layout equals the port).

## G12 — stale diff row (1 row)

Orchestrator note: `$BASE/diff/attribution-sfdp.tsv` was regenerated from the committed `e424bafc` attribution after this classification. The row is gone (sfdp now has 3 rows: +1367, +1879, −2556), so G12 is empty in the final tables.

- `attribution-sfdp.tsv` was generated while T12's first run had `tree-share-examples-world` as `harness-error` (port render
  budget overrun under contention). T12 re-ran the row alone before committing; `e424bafc:test/corpus/attribution-sfdp.json`
  has it `drift-exonerated`, as `4c7df5d9` does. No change at commit. T14: regenerate the attribution diff before using it.

## Roster groups on engines (G1–G4)

- Every `- →` / `→ -` row's id has the same survey transition in T13a; the engine tables hold no other roster change.
- Native engine renders of the joiners: 2 runs per side, `-Txdot`, for each joiner on each engine (11 × 7, less 1879 fdp and
  1367/1879 sfdp, rendered more often below) plus 2783 on osage and patchwork: 76 id × engine pairs, rc 0, one output per
  side, and the same hash on 16.1.2 and 16.1.3 for all 76.
- 1879: fdp port-error `splines=compound: cluster-avoiding edge routing (compoundEdges) is not supported yet` in engine, json,
  map, plain (#354, open); sfdp engine diverged (19728 diffs), json/map accepted through the new attribution
  (drift-exonerated at `e424bafc`; native sfdp xdot/json 1 output / 8 runs each side, identical across versions).
- 1367: sfdp engine diverged (852 diffs, first `528.86 vs 527.35`), json accepted (exonerated at `e424bafc`); native sfdp xdot/json
  1 output / 8 runs each side, identical across versions.
- 2783/2784 old values differ per engine (port-error on circo, fdp, neato, sfdp, twopi; pass on osage, patchwork; json/map
  `accepted` for 2784 on several engines); all leave because 2783/2784 are survey structural-match (#358). 2784 was not rendered.

## Ruled out

- 16.1.3 C change behind G2–G4, G7–G12: native byte-identical across versions (or the same variant set, G10) for every id
  rendered; same exit status.
- Port change behind G6: the 16.1.2 oracle returns 2–8 distinct outputs per G6 id (2 / 38 on share-b124 json), 16.1.3 one;
  the 4be61af2 port passes against 16.1.3 on 2475_2 (counterfactual above). The only `src/layout/fdp` commit after `4be61af2`
  is `dafe3e59` (mapc), which cannot touch the G6 inputs: 2475_1/2475_2 use anonymous `cluster=true` subgraphs no endpoint
  can name; 2108 and plugins name only lowercase `cluster_…` subgraphs, where the old prefix test and `is_a_cluster` agree;
  1652, 2371, share-b124 have no subgraph.
- Carried patch (agstrcanon, label canonicalization): pristine 16.1.3 equals carried 16.1.3 on the three fdp ids rendered (G6).
- Native nondeterminism behind G7/G8: 2556 is deterministic on both versions; 2717's old divergence was against the layout
  16.1.3 always gives, so the old failure was the port's extra node.
- Load casualties (T10/T11/T12): re-measured by the orchestrator, absent from the final tables except G11/G12, both diagnosed above.
