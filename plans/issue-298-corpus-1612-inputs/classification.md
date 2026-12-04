# Classification: the corpus entries #298 admits (T2, gate 6)

Measured 2026-12-02 on `chore/issue-queue` (port = base `c00c50a2`, no `src/`
change) against native **16.1.2 carried** (the oracle, ADR-0004), with native
16.1.1 carried for attribution only.

## Method

- Harness: [harness/classify.mjs](harness/classify.mjs), copied from #148's.
  Per (id, format) it renders native 16.1.2 carried, native 16.1.1 carried and
  the port (`test/corpus/render-one*.ts`) and scores them with the walkers' own
  comparators: `survey.ts` `diffVerdict` (svg), `compare-xdot.ts`,
  `compare-dot.ts`, `compare-plain.ts`, `compare-json.ts`, `compare-map.ts`
  (cmapx), at the deterministic tolerances the walks use. A native render is a
  reference when it is complete, whatever its exit code.
- Command, from the repository root, with no environment override:

  ```
  npx tsx plans/issue-298-corpus-1612-inputs/harness/classify.mjs "$TMPDIR/issue-298-classify"
  ```

  That takes the harness's defaults: pool 4, cwd `~/git/graphviz-16.1.2/tests`
  (the corpus root), and these builds:

  | build | `dot` binary | `GVBINDIR` |
  |---|---|---|
  | native 16.1.2 carried (oracle) | `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot` | `/tmp/ghl1612-carried` |
  | native 16.1.1 carried (attribution) | `~/git/sseely/graphviz-carried/build/cmd/dot/dot` | `/tmp/ghl1611-carried` |

  The raw rows (`classify.json`) and every render's stdout and stderr stay in
  the out directory and are not committed; the table below is their summary.
  The harness preflights the oracle only. The 16.1.1 plugin directory was
  checked by hand (`config8` present); a wiped one shows as `incomplete` rows
  for native 16.1.1, never as a verdict.
- Ids chosen: the 12 entries T1 admitted and `2760` (quarantined; a control
  that the port still renders). No `src/` behaviour changes in this mission, so
  no other corpus id can move. Engine `dot`; formats svg, xdot, dot, plain,
  json, cmapx: 78 rows, no timeout. Oracle preflight passed. Load 2 to 5.
- Inner stacks of port throws: [harness/throw-site.ts](harness/throw-site.ts)
  (the public boundary wraps the throw; the workers print only the wrapper).
- Classes are AD-6's. Every id has the same class on all six formats.

## Result

Of the 12 admitted ids: 4 conformant, 7 render skips (4 the port renders, 3 it
throws on), 1 pending-port. `2760` stays quarantined.

| id | class | per-format result (svg, xdot, dot, plain, json, cmapx) | native 16.1.2 first error | port behaviour | issue |
|---|---|---|---|---|---|
| `2762` | conformant | conformant on all six; dot, plain, cmapx byte-equal | none (exit 0) | renders | — (stderr: #225) |
| `2762_1` | conformant | conformant on all six; dot, plain, cmapx byte-equal | none (exit 0) | renders | — (stderr: #225) |
| `2764` | conformant | conformant on all six; dot, plain, cmapx byte-equal | none (exit 0) | renders | — (stderr: #216) |
| `2764_1` | conformant | conformant on all six; dot, plain, cmapx byte-equal | none (exit 0) | renders | — (stderr: #216) |
| `2870_3` | pending-port | native exit 0 on all six; port errored on all six | none (exit 0, stderr empty) | throws `reading 'info'` at `src/layout/dot/position-ycoords.ts:142` | #300 |
| `2745` | render-skip | native exit 1, 0 bytes on all six; port equals native 16.1.1's document on all six | `trouble in init_rank` | renders; prints no error | #299; message: #318 |
| `2746` | render-skip, port throws | native exit 1, 0 bytes on all six; port errored on all six | `in routesplines, Proutespline failed` | throws `reading 'x'` at `src/pathplan/route.ts:45` | #302 |
| `2761` | render-skip, port throws | native exit 1, 0 bytes on all six; port errored on all six | `install_in_rank` | throws `reading 'info'` at `src/layout/dot/position-ycoords.ts:199` | #235; message: #318; component name: #349 |
| `2761_1` | render-skip, port throws | as `2761` | `install_in_rank` | as `2761` | #235; message: #318 |
| `tree-doc-infosrc-record` | render-skip | native exit 1, 0 bytes on all six; port equals native 16.1.1's document on all six | `in routesplines, Pshortestpath failed` | renders; prints the same three lines | #299 |
| `tree-doc-dotguide-structs` | render-skip | as above | `in routesplines, Pshortestpath failed` | as above | #299 |
| `tree-graphs-directed-structs` | render-skip | as above | `in routesplines, Pshortestpath failed` | as above | #299 |
| `2760` (control) | quarantined `oracle-crash` | native 16.1.2 and 16.1.1 SIGSEGV on all six; port renders all six | (SIGSEGV after two rankset warnings) | renders (svg 4711 bytes) | — (upstream `xfail`) |

Native 16.1.1 carried, for attribution: SIGSEGV on `2762`, `2762_1`, `2764`,
`2764_1`, `2870_3`, `2746`, `2761_1` (and SIGSEGV or SIGABRT on `2761`,
depending on the format); exit 1 **with** a document on `2745` and the three
`tree-*`, which is why the port, unchanged, still equals that document.

## For T4

Render-skip ids and their first error, as the render-skip table words it:

| id | firstError | row |
|---|---|---|
| `2745` | `trouble in init_rank` | existing |
| `2746` | `in routesplines, Proutespline failed` | new |
| `2761`, `2761_1` | `install_in_rank` | existing |
| `tree-doc-infosrc-record`, `tree-doc-dotguide-structs`, `tree-graphs-directed-structs` | `in routesplines, Pshortestpath failed` | existing (the row `graphs-structs` is in) |

The three `tree-*` print pathplan's
`lib/pathplan/…/shortest.c:194: destination point not in any triangle` line
first; it is not an `Error:` line, and the table already files `graphs-structs`
(the same failure) under the `Pshortestpath` error, so they go there.

Port-throw ids: `{ 2870_3, #300, src/layout/dot/position-ycoords.ts:142 }`,
`{ 2746, #302, src/pathplan/route.ts:45 }`,
`{ 2761 and 2761_1, #235, src/layout/dot/position-ycoords.ts:199 }`.

## Throw sites (diagnosis)

### `2870_3`: #300 (`lib/dotgen/flat.c:flat_edges`, `33bead027`)

- **Mechanism:** the port's `ND_other` scan has no self-loop filter (16.1.1's
  behaviour), so the rank-0 labelled self loop `a -> a` adds the rank −1
  "abomination"; that rank is empty, and `set_ycoords`' `exact_ranksep` loop
  reads its `v[0]`.
- **Origin:** `src/layout/dot/flat.ts:424-431` `rankHasNonAdjacentLabel`.
- **Causal chain:** `flatEdges` returns nonzero → `dotPosition`
  (`position.ts:190`) re-runs `setYcoords` → `setYcoordsInitial` (`:190`) calls
  `recomputeMaxht` because the input sets `ranksep="1.0 equally"` and
  `rankdir=LR` → `position-ycoords.ts:142` reads `rankArr[-1].v[0].info`. C
  16.1.1 segfaults at the same loop (`lib/dotgen/position.c:813-818`); 16.1.2
  never adds the rank (`aghead(e) != agtail(e)` in the `ND_other` scan).
- **Confirmed:** a scratch edit adding that filter makes the port's svg equal
  native 16.1.2's (generator comment and `<svg>` line wrap aside), stderr empty.
  Restored; not committed. The edit, in `rankHasNonAdjacentLabel`, replaces
  `if (hasNonAdjacentLabel(n.info.other)) return true;` with C's loop:

  ```ts
  const other = n.info.other;
  for (let j = 0; other && j < other.size; j++) {
    const e = other.list[j];
    if (isLabeledFlat(e) && !e.info.adjacent && e.head !== e.tail) return true;
  }
  ```

  Re-run in review through the harness (`classify.mjs <out> 2870_3`): conformant
  on all six formats, stderr equal to native's.
- **Ruled out:** a different 16.1.2 change (the one-line filter alone closes
  the whole difference); a parse or cluster difference (the output equals
  native once the filter is in).

### `2746`: #302 (`lib/pathplan/route.c:reallyroutespline`, `fbd49b34f`)

- **Mechanism:** `findMaxDev` returns −1 when no interior point deviates, and
  `reallyRoute` indexes `inps[-1]`.
- **Origin:** `src/pathplan/route.ts:299` (throw surfaces in `ptSub`, `:45`).
- **Causal chain:** `routeSpline` ← `routeThroughPolygon`
  (`src/common/splines-routespl.ts:389`) ← `routeSplines`. C returns −1 at
  `route.c:142` (`if (maxi < 0)`), `routesplines_` prints
  `in routesplines, Proutespline failed`, and the caller prints
  `lost 00 1 edge`: native's two error lines.
- **Ruled out:** the routespl.c side (#323 already ported both failure
  branches, tested with `routeSpline` mocked; #302's comments).
- Not re-confirmed by a scratch edit here: #302's own comments already hold
  the 16.1.2 native evidence for this input and the same stack.

### `2761`, `2761_1`: #235 (`lib/dotgen/dotinit.c:dotLayout`)

- **Mechanism:** under `pack`, `dotLayoutComponent` discards `dotMincross`'s
  return code and runs `dotPosition` on a component whose ranks were never
  built.
- **Origin:** `src/layout/dot/pack-components.ts:251`.
- **Causal chain:** `installInRank` fails on rank 2 with `n=0`, `an=0` (a
  temporary trace; the same rank and counts native reports:
  `install_in_rank, line 1141: _cc_0 %0 rank 2 i = 0 an = 0`) → `buildRanks`,
  `mincross`, `dotMincross` return −1 → ignored → `setYcoordsCopy`
  (`position-ycoords.ts:199`) reads `rank[r].v[0].info` of an empty rank. C's
  `dotLayout` returns the code (`dotinit.c:275-278`) and `doDot` stops
  (`:441-445`).
- **Confirmed:** a scratch `if (rc !== 0) return rc;` there removes the throw on
  both inputs (svg 2277 and 2279 bytes). Restored; not committed. The edit
  replaces `dotMincross(sg);` with
  `const mincrossRc = dotMincross(sg); if (mincrossRc !== 0) return mincrossRc;`.
- **The trace**, also a scratch edit, restored: in `installInRank`
  (`mincross-build.ts`), where `placeInRankSlot(g, n, r) < 0`, print
  `g.name`, `n.name`, `r`, `g.info.rank[r].n` and `g.info.rank[r].an`, then
  `npx tsx test/corpus/render-one.ts <tests>/2761.dot dot`. Output, re-run in
  review: `_cc_1  rank 2 i = 0 an = 0` on `2761` and `_cc_0  rank 2 i = 0 an = 0`
  on `2761_1`. The component is `_cc_1` on `2761` where native says `_cc_0`:
  that is #349, below. The node name is empty where native prints `%0`.
- **Ruled out:** a different layout state from native's (the trace shows the
  same rank and counts, and the same component up to #349's numbering); the
  missing `install_in_rank` message as the
  cause (it is a second, independent gap: the `agerrorf` is not ported, #318).

## New defect found on the way: #349 (`lib/pack/ccomps.c:cccomps`)

On `2761` native's rankset warning names component `_cc_0`; the port's names
`_cc_1`. C numbers cluster-aware components in the derived graph's node order,
where `deriveClusters` creates every top-level cluster's node before any plain
node (`ccomps.c:299` before `:301`); the port's `cccompsWithClusters`
(`src/layout/dot/pack-components.ts:146-174`) numbers them in root node order.
The order reaches `packSubgraphs`, so it changes drawings: two probes in
[harness/probes/](harness/probes/) differ from native on `-Tplain` (tied sizes;
`packmode=array_u`; capture commands in
[harness/probes/README.md](harness/probes/README.md)), and 16.1.1 carried equals 16.1.2 carried on both, so it is
not a 16.1.2 change. No audit ticket covers `ccomps.c` and no open issue named
it: filed as #349 (`follow-up`).

## Known stderr differences on the conformant ids (listed, not reclassified)

| ids | native | port | tracked |
|---|---|---|---|
| `2762`, `2764`, `2746` | `badly delimited number … in line 1 of <file path> splits into two tokens` | `… in line 1 of input splits …` | wording: the library has no file name |
| `2762`, `2762_1` (and `2760`) | `… was already in a rankset, deleted from cluster %1` | `… deleted from cluster ` (empty name) | #225 |
| `2764`, `2764_1` | 5 lines `node Ho0er0est, port 0 unrecognized` / `node Ho0er0tra0e0o0top, port 0 unrecognized` | none | #216 |
| the three `tree-*` | `lib/pathplan/<build path>/shortest.c:194: destination point not in any triangle` | `destination point not in any triangle` | wording: C's `__FILE__` prefix, as on `graphs-structs` |

## The issue's `build_ranks` claim

`2762`, `2762_1` (upstream 2762, `d4bffbb00`) are conformant on svg, xdot, dot,
plain, json and cmapx, with no port change. `2764`, `2764_1` likewise. The
`makeCompoundEdge` claim (`2ffee4000`) has no corpus file; T3 pins it.

## Issues commented or filed

- #300: `2870_3`, throw site, scratch confirmation.
- #302: `2746` admitted, throw site with current line numbers.
- #235: `2761`, `2761_1`, trace and scratch confirmation.
- #318: `2745` as a second probe for the `ns.c:init_rank` line; new checklist
  line `lib/dotgen/mincross.c:install_in_rank`.
- #299: the seven admitted render-skip ids by first error (34 → 41).
- #349 (new, `follow-up`): `cccomps` component order.
