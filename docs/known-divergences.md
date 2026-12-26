<!-- SPDX-License-Identifier: EPL-2.0 -->

# Known divergences from C Graphviz

@knowvah/dot-engine aims for the closest possible fidelity to the canonical C
implementation. The C source is the specification; an unlisted difference is
treated as a defect, not accepted behavior.

> **What "match" means here.** The corpus parity verdict named `conformant`
> is a **tight deterministic tolerance**, *not* literal byte-for-byte SVG
> equality: numeric coordinates and paths must agree within **±0.01** and all
> non-numeric content (tags, colors, text) must be exactly equal
> (`compareSvg(…, 'deterministic')`). Throughout this document, "match" and
> "conformant" refer to that tolerance verdict. Full definition:
> [Conformance](./conformance.md).

Where the output *does* differ, it falls into exactly one of four classes:

1. **Accepted deltas** — differences we have investigated, understand to the root
   cause, and have **deliberately chosen not to make conformant**. Each is bounded,
   characterized, and justified below. These are not bugs and will not be
   "fixed" without a specific, separately-scoped reason.
2. **Tracked long tail** — known gaps that *will* be closed, each with an
   oracle-pinned fix. These live with live counts in
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md).
3. **Non-goals** — intentional scope boundaries (formats and mechanics we never
   set out to reproduce).
4. **Upstream fixes carried (U-series)** — an upstream defect in the oracle that
   we have fixed and filed as a graphviz merge request. The oracle build carries
   the fix as a patch, so the port and the oracle agree. See
   [Upstream fixes carried](#u-series).

The authoritative, continuously-updated records are
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
(per-input parity dashboard vs. native `dot`) and
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
(algorithm-level port-status inventory).

The **machine-readable** source of truth for which graphs are *accepted* (class 1
below) is
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json).
The tooling joins it at report time: `PARITY-dot.md` splits **accepted deltas** from
the **tracked** backlog, and the rules gate sources its allowlist from it. The
prose sections below explain each entry (A1 is live; A2, A3, A6b and A8 are closed
and kept as history; A10 has had no live entry since graphviz 16.1.3 took its
ids out of the walks, and needs its entries again at the next `dot` survey,
[#358](https://github.com/knowvah/dot-engine/issues/358)). Two CI tests keep this list from silently rotting:
`accepted-divergences.test.ts` enforces that every accepted graph still diverges,
and `registry-staleness.test.ts` fails when an entry in a per-engine registry no
longer matches its committed walk row.

---

## Accepted deltas (we deliberately do not make conformant)

We accept a delta — rather than chase byte-parity — only when **all** of the
following hold:

- The root cause is a **portability constraint** (something the JavaScript/
  browser runtime cannot reproduce exactly), not a logic error in the port.
- The difference is **sub-perceptual** and provably **bounded**.
- A fix would have **disproportionate cost and blast radius** relative to the
  reward (typically: it would touch a shared primitive used by hundreds of
  already-conformant graphs, risking regressions for a fraction-of-a-pixel
  gain).

When we accept a delta we characterize it here so consumers are never surprised.
Graphs affected by an accepted delta are validated against a **structural /
tolerance** bar instead of a byte bar.

### A1. Floating-point determinism (force-directed engines)

**Affected:** `neato`, `fdp`, `sfdp`, `circo`, `twopi`, `osage` (the iterative,
spring-model engines). The `dot` engine's *layout* is **not** affected by this
iterative-model determinism; the former `dot` spline-routing floating-point
deltas (A3, A8) are closed and kept below as history.

<!-- Code review: GVBINDIR=/tmp/ghl1613-carried (and the sibling /tmp/ghl* dirs) sit in world-writable /tmp, so on a shared host another user could pre-create the directory and plant plugin libraries the native oracle would dlopen. Revisit if the oracle runs on a shared or multi-user machine or in CI with untrusted co-tenants. -->

> **Scope, historically an unmeasured caveat — now partially measured.** The
> **main dot-engine SVG survey** (`test/corpus/survey.ts`) is still
> **dot-only**: the native oracle runs under `GVBINDIR=/tmp/ghl1613-carried`, which
> symlinks **only** the `core` + `dot_layout` plugins
> (`test/corpus/gen-headless-gvbindir.sh` loops over exactly `core dot_layout`
> — no `neato`/`fdp`/`circo`/`twopi`/`osage`/`sfdp` layout plugin is present),
> and both oracle and port are invoked with the `dot` engine. So corpus ids
> like `*_neato` / `*_circo` / `root_twopi` are *filenames* laid out with
> `dot` on that survey, not their native engine, and A1 matches **zero**
> graphs there — not because the engines are proven conformant, but because
> that particular survey never exercises them.
>
> **But all six A1 engines now have their own native-engine survey**, via
> `test/corpus/engine-walk.ts` + `parity-report.ts` (`GVBINDIR`-independent —
> each spawns `dot -K <engine> -Txdot` directly), at two different rigor
> levels documented separately below: `circo`/`twopi`/`osage` run at the same
> **±0.01 deterministic** tolerance as the dot survey with per-id root-cause
> triage ("Engine-track acceptance" below); `neato`/`fdp`/`sfdp` run at a
> looser **±0.5 characterization** tolerance with per-id attribution
> ("Iterative-engine characterization" below). Current cross-engine numbers:
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md).

**Characterization.** These engines run iterative numerical layouts whose results
depend on floating-point rounding — specifically fused multiply-add (FMA) and
`Math.pow`, which can differ across JavaScript engines and CPU architectures. The
port matches C's operation order where it can (`src/common/fma.ts`,
`src/common/arm-pow.ts`) — e.g. `sfdp` pins to ~6 significant digits against the
native oracle with a matched PRNG and `fma` — but exact, identical-coordinate
reproduction is **not guaranteed cross-platform**. Topology is preserved; the
potential divergence is in fine node coordinates.

**Why accepted.** This is a hard constraint of running in JS, not a design choice
— the same family as the (since closed) A3/A8 `hypot`/FMA sensitivities. There is no way to guarantee
bit-identical transcendental/FMA results across all target runtimes, so a byte bar
would be untestable rather than merely expensive. **Assessing A1** (as opposed to
just caveating it) required a separate native-engine parity track — built
2026-07-11 as `test/corpus/engine-walk.ts` + `parity-report.ts`, surveying each
input under its own engine instead of `dot`. The honest ceiling on that work is
to **narrow** A1 to "no active divergence on the reference platform," never to
eliminate the cross-platform caveat; the results so far (below) hold to that
ceiling: `circo`/`twopi`/`osage` have each surfaced and root-caused a handful of
genuine A1/A9 instances, and `neato`/`fdp`/`sfdp` now sit at 100/98.8/69.4%
within 0.5pt of native over the 955-item universe (graphviz 16.1.3), meaning
the ported arithmetic (`fma.ts`, `arm-pow.ts`, matched PRNG) holds for most
graphs — and all but three diverged ids of the 955-item universe are individually
attributed by injection (solver drift vs. port defect) rather than left as
untriaged drift. See the iterative-engine characterization below.

**Engine-track acceptance: twopi arrows family.** <a id="a1-twopi-arrows-family"></a>
The blockquote above describes the dot-engine SVG survey, where A1 matches zero
graphs; the separate `twopi` **xdot engine track** (`parity-twopi.json`, native
`dot -K twopi -Txdot` oracle, `test/corpus/engine-walk.ts`) *does* run under its
native engine and surfaces a concrete, verified A1 instance on 9 corpus ids:
`graphs-arrows`, `graphs-newarrows`, `graphs-arrowsize`, `linux.x86-arrows_dot`,
`macosx-arrows_dot`, `nshare-arrows_dot`, `share-newarrows`, `windows-newarrows`,
and (added 2026-07-28, new to the 905-item universe) the directed/ sibling
`tree-graphs-directed-oldarrows` — each diverging on a single dominant edge
(`Z->I` or `i->Z`; 12–64 draw-op diffs). Injection A/B (decision journal, 2026-07-10 "injection A/B verdicts:
twopi arrows family EXONERATED..." entry) proved the mechanism directly:
dumping native `spline_edges`'s entry `ND_pos` and injecting it into the
port's `splineEdgesShifted` produces **fully conformant** output on
`graphs-arrows` (`Z->I` becomes byte-identical to the oracle, same 7/14-point
spline) — so the divergence is 100% pre-routing node-position drift out of
`twopi`'s PRISM overlap-removal solver, and the port's spline routing/emission
is exonerated. The visible symptom on 6 of the 8 ids is a bezier point-count
flip (`unfilled_bezier[ptCount]: 8 vs 14`): `Proutespline`'s fitted piece count
is sensitive to which side of an obstacle boundary the drifted node position
lands on, so a sub-ULP position difference downstream of PRISM's iterative
solve flips the fitted spline's segment count (the other 2 ids,
`graphs-arrowsize`/`nshare-arrows_dot`, show the same drift as a smaller
position-only delta with no piece-count flip). Accepted at the engine-track
level via `test/corpus/accepted-divergences-engines.json`, joined into
`PARITY-twopi.md` by `parity-report.ts` — the same join `accepted.ts` performs
for the dot-track `PARITY-dot.md`. All nine ids now read `oracle-nondeterministic`
on the twopi xdot track, because native itself varies on them: see the ruling
paragraph below.

The `oldarrows` RCA (2026-07-28) pinned the exact flip site of the family's
point-count symptom. Its `i`–`Z`–`I` fan is collinear on a ring diameter, and
pathplan `directVis`'s `intersect()` blocks a sight-line when an obstacle
vertex lies "on" the segment — where `wind()`'s 1e-4 collinearity tolerance
makes even a node 270pt away from the segment count as collinear, and
`inBetween()` (which assumes collinearity) then degenerates to testing only
the **x projection**: the vertex blocks iff its x falls strictly inside the
ULP-wide interval between the two endpoint x coordinates. Which of the two
mirrored radial edges bends therefore hinges on the last-ULP ordering of
three nominally equal x values out of PRISM's solve — C bends `Z->I`
(node `i`'s axis vertex lands inside its interval), the port bends `i->Z`
(node `I`'s vertex lands inside its own). Replicating `directVis` offline on
each side's dumped obstacle set reproduces each side's decision exactly, and
injecting the oracle's pre-routing `ND_pos` into the port yields 0 diffs
(`attribution-twopi.json`) — routing and emission are byte-faithful.

**Native does not repeat these edges (2026-12-13, #336).** Native draws `Z->I` and
`i->Z` in two or three ways from run to run, because GTS orders edges by allocation
address: twopi's overlap removal triangulates through `lib/neatogen/overlap.c:366`
(`call_tri`) into `lib/neatogen/delaunay.c:delaunay_tri`, whose
`gts_surface_foreach_edge` walk (`delaunay.c:347`) visits edges in that order.
Since #336 the port has one edge wrong where it had two, measured against the
drawing native makes most often; against a run that draws `Z->I` straight, the port is
worse than before. The text above describes the state before #336.

**Ruling (#391, Option 1, 2026-12-14).** There is no single native drawing to equal,
so all nine ids read `oracle-nondeterministic` on the twopi xdot track. Four of them
(`linux.x86-arrows_dot`, `macosx-arrows_dot`, `nshare-arrows_dot`,
`tree-graphs-directed-oldarrows`) get that status from the walk's probe, which draws
native three more times on a divergence. The probe often misses the variation on the
other five, and its per-machine record then keeps them `diverged`. So those five are
pinned in `test/corpus/oracle-nondeterministic.json`, which the probe reads first.
Each pin holds its measurement: 40 runs of the carried 16.1.3 build, `-Ktwopi -Txdot`,
on 2026-12-15, counted by distinct output with
`bash plans/issue-391-twopi-arrows-nondeterministic/harness/measure.sh 40`. A pin's
`nDraws` is the number of distinct outputs those runs showed, so it is a lower bound.
Run the harness again after an oracle or carried-patch change, and update the pins
from its output:

| id | distinct | runs per output |
|---|---:|---|
| `graphs-arrows` | 3 | 30, 9, 1 |
| `graphs-newarrows` | 2 | 34, 6 |
| `graphs-arrowsize` | 3 | 32, 4, 4 |
| `share-newarrows` | 3 | 33, 6, 1 |
| `windows-newarrows` | 2 | 34, 6 |

A pin applies only after a row diverges, so a pinned row that equals native still
reads `pass`. Because a pin decides without drawing native, a pinned row cannot show
a new port regression on the twopi xdot track; a change to twopi layout or routing
needs these five ids compared with native by hand.

Remove a pin only with this paragraph. To remove one: delete it from the pin file;
re-walk its id as #391's AD-4 did (copy `parity-twopi.jsonl` without the row to
`$TMPDIR`, run `engine-walk.ts twopi` on the copy with `XDG_CACHE_HOME` in `$TMPDIR`,
and put the new row back where the old one sat in `parity-twopi.jsonl` and
`parity-twopi.json`, recounting `counts`); regenerate the dashboards with
`parity-report.ts`; and edit this paragraph and its table.

The nine entries in `accepted-divergences-engines.json` stay (#391's AD-5). The
twopi xdot track no longer reads the five pinned ones, since those rows are not
`diverged`, and their bounds (32, 32, 64, 12 and 12 draw-op diffs) describe the rows
before #336. What still reads them is the plain track:
`accepted-divergences-plain.json` accepts these ids because they diverged on the
xdot track with an accepted mechanism. Issue
[#391](https://github.com/knowvah/dot-engine/issues/391) has the measurements.

**fdp json pin: `graphs-b143`.** <a id="a1-fdp-b143-json"></a> Native fdp gives two
json outputs for `graphs/b143.gv`: 40 runs of the carried 16.1.3 build
(`-Kfdp -Tjson`, from the corpus root, 2026-12-18) showed one 31 times and the other
9 times. The two differ only in edge-label positions: 102 `lp` and `_ldraw_` values,
each 24pt apart. The port equals the 9-run output exactly (0 diffs at the 0.5pt fdp
bar). Which native drawing the walk caches is chance, and the probe's three extra
draws often miss the rarer one, so the row read `conformant` at `00f44d45` and
`diverged` on the 2026-12-16 sweep with no port change. The pin in
`test/corpus/oracle-nondeterministic.json` makes it read `oracle-nondeterministic`;
the fdp xdot track already reads that from the probe. Why native varies here is not
traced. `measure.sh` covers only the twopi ids; re-measure this pin by hand after an
oracle or carried-patch change (40 runs, count distinct outputs), and remove it as
the paragraph above says, with `json-walk.ts fdp` and `json-parity-fdp.jsonl` in
place of the engine walk and its files.

`1855` is the radial/star **mirror** variant of the same pre-routing PRISM FP
mechanism (accepted 2026-07-11): its 31 leaves are exactly cocircular, so the
star layout is reflection-symmetric and PRISM's overlap removal sits on a
symmetry-unstable equilibrium; a 1-ULP V8-vs-libm `cos`/`sin` difference at 5
leaf angles in `circleLayout`'s `setAbsolutePos` selects the opposite mirror
basin, and the whole radial layout lands as the exact x-axis mirror of the
oracle's (max node displacement 6.04pt, bb preserved). Injection A/B proved
both directions: feeding C's exact `circleLayout` positions into the port's
PRISM reproduces the oracle node-for-node (3e-14), and restoring only the 5
ULP-divergent leaf positions flips the entire layout back to the port's
mirror. Full RCA: `.agent-notes/twopi-radial-drift-rca.md` (decision journal
2026-07-11).

The same star diverged on the `circo` track (accepted 2026-10-16, 599
draw-op diffs, at most 0.71pt) until [U13](#u13), and passes since: the
triangulation no longer depends on allocation addresses. The record follows. The port mirrors clang's FMA contraction and
evaluation order in `circpos.c`, so 31 of the 32 positions entering PRISM are
bit-exact. The last one is off by 1 ULP, because V8 and Apple libm round
`cos`/`sin` differently at three child angles in `positionChildren`. PRISM's
Delaunay triangulation then flips one nearly cocircular diagonal on the mirror
axis. Injection A/B: given the native `cos`/`sin` values, the port matches the
oracle. Given V8's values, the native build produces the oracle's layout in 22
of 30 runs and the port's layout in the other 8, because GTS orders its edges
by allocation address.

**Iterative-engine characterization: neato/fdp/sfdp.** <a id="a1-iterative-characterization"></a>
Unlike the `circo`/`twopi`/`osage` engine tracks above, which are held to ±0.01,
`neato`/`fdp`/`sfdp` are compared at ±0.5pt, and each of their diverged ids is
attributed, as described below — `engine-walk.ts` records a `tolerance: 0.5`
field for these three and `parity-report.ts` renders them in a separate
"Iterative engines (±0.5 characterization)" section of
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md),
explicitly **not** comparable to the ±0.01 deterministic pass rates elsewhere
in this document. Current counts against graphviz 16.1.3 (955-item
universe; pass % leaves out inputs the C oracle cannot render and inputs whose
native output varies from run to run, per [Conformance](./conformance.md)):

| engine | surveyed | within ±0.5pt | non-conformant | port error / timeout | oracle error | oracle nondeterministic |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 955 | 954 (100%) | 0 | 0 | 1 | 0 |
| `fdp`   | 955 | 936 (98.8%) | 11 | 0 | 6 | 2 |
| `sfdp`  | 955 | 663 (69.4%) | 292 | 0 | 0 | 0 |

The two nondeterministic inputs on `fdp`, `2620` and `windows-proc3d`, whose
native output varies from run to run, are left out of its pass %. There were
more until graphviz triangulated without GTS ([U13](#u13)): `share-b51` and
`graphs-b143` on `fdp`, and `linux.x86-neatosplines_neato1` on `sfdp`, now read
the same on every draw, and pass. `1879` on `fdp` (`splines=compound`) was a port
error until cluster-avoiding edge routing was ported
([#354](https://github.com/knowvah/dot-engine/issues/354)); it now diverges by
solver drift alone. Four of `fdp`'s six oracle errors are the
[render skip](#render-skip-16-1-2) on `fdp` itself.

(The universe shrank from 957 to 955 on 2026-12-25: `2783` and `2784` left the
walks of these engines, `circo` and `twopi`
([A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)).)

(Native fdp used to crash on `2239` and, in some runs, on `2620`. Patch `0011`
([U8](#u8)) ends both crashes. `2239` now renders the same way every
time and the port differs only by solver drift; `2620` varies from run to run.)

(The universe grew from 942 to 957 with the full walks of 2026-12-16 to 12-18:
15 ids joined the `dot` survey's conformant set, `2783` and `2784` among them.)

(The universe grew from 933 to 942 at graphviz 16.1.3 without a port change.
11 ids joined the `dot` survey's conformant set: `1367` (byte-faithful input,
`678646ad`), the five #314 ids whose images native now finds, and five inputs
#298 admitted. `2783` and `2784` left it.)

(The universe grew from 898 to 933 at graphviz 16.1.2 without a port change:
53 ids that earlier port fixes had already made conformant entered the walks
when the `dot` survey was re-run, and the 18 render-skip ids left.)

(The `fdp` pass rate rose from 77.5% because the earlier committed walk
predated the port state of the previous mission. The `neato` rate rose from
90.5% when the fused stress kernels of the 16.1 disassembly reached the
production kD path (post-16.1 follow-ups part 5, T15): 83 ids that had
diverged by solver drift now pass, among them the formerly accepted per-id
residual `2619_2`, whose acceptance is retired; at graphviz 16.1.2 the
two `neato` ids outside ±0.5pt were `2784` (A10) and `2371` (A1 drift); at
16.1.3 `2784` is out of the walks until the next `dot` survey (#358) and `2371`
is the only one.)

(The first sweep, 2026-07-11 at 762 items, measured 263/311/260 within
±0.5pt — the jump to the current rates came from per-id fixes landed since,
chiefly neato's unported `user_pos`/`P_SET` handling, the engine-init
consolidation, and the `setEdgeType` macro-vs-function fix.)

Unlike at first sweep, the diverged rows of the 955-item universe are
individually attributed against graphviz 16.1.3, except the sfdp newcomers
`2753` and `2754` ([#257](https://github.com/knowvah/dot-engine/issues/257)) and
`2825` ([#421](https://github.com/knowvah/dot-engine/issues/421)): the injection harness
(`test/corpus/attribute-divergence.ts`) feeds the native oracle's
pre-routing `ND_pos` into the port and re-compares, and every other
diverged id is `drift-exonerated` (the port's routing and emission
reproduce the oracle exactly once the solver drift is removed). fdp `1436`
was an exception until
[#211](https://github.com/knowvah/dot-engine/issues/211), and fdp `2717`
until [#303](https://github.com/knowvah/dot-engine/issues/303)
ported 16.1.2's `mapc` (see [16.1.2 ports](#pending-16-1-2-ports)): the port
now gives native's majority layout. At graphviz 16.1.2 native's own output for
`2717` varied between two layouts (the majority in 13 to 18 of 20 draws, by
format); 16.1.3 gives only the majority layout, and `2717` passes on every
walk. fdp `1436`, `2760`, `2768`, `2768_1`, `2768_2`, `2769`, `2769_1` and
`2769_2` were one deterministic defect
([#224](https://github.com/knowvah/dot-engine/issues/224)) and pass on every walk
since it was fixed: two clusters, or a cluster and a node, of one name share a
derived node in native `deriveGraph`, and the port built two. If an edge leaves
the first of two sibling clusters of one name, native segfaults
(`agedge` on a node of another graph); the port draws the graph and ignores that
edge while it places the cluster's nodes. One was a separately accepted per-id residual: sfdp `241_0`'s
host-libm `pow` drift (re-diagnosed by T28; its injection row reads
`drift-exonerated` since `12dddc48`). It is under 0.01 pt since
[#450](https://github.com/knowvah/dot-engine/issues/450) and its
acceptance is retired. sfdp `2556`'s NaN layout was a second
one; it equals native since
[#208](https://github.com/knowvah/dot-engine/issues/208) and its acceptance is
retired ([A6b](#a6b-degenerate-nan-layout)). fdp `241_0` passes since
`fix(T9): start swapped cdt faces at the new diagonal as gts does` (see the fdp
paragraph under A9). fdp `2471` and sfdp `2371`
used to keep edge-label positions (`lp`) that differed after injection, i.e.
the xlabel placer picked a different candidate. `2471` cleared once the
port's `dotneato_closest` rounded like clang's fused de Casteljau evaluation
and DIST2: its edge-label anchors had differed by 1-2 ULP, which tipped the
placer's strict enclosure test. `2371` cleared once the port's R-tree copied
rects by value, as C does. The native fdp layout of `2471` varies from run
to run, so its row records one run. (sfdp `42`
is A1 drift, see [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md).)

**Where sfdp's solver drift starts (part 10, T2).** An instrumented native
sfdp, traced against the port on small ids, first differs at the last bit of
`pow(dist, 1-p)` in the repulsive force (`lib/sfdpgen/spring_electrical.c:625,617`;
port `spring-electrical.ts:260`). On `flatedge`,
`pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` gives `...8811p+2` natively
and `...8812p+2` in the port; `graphs-p` and `1767` start the same way.
Adaptive cooling amplifies the bit: it reaches `x[0]` at iteration 5,
`max|dx|` is 2.4e-9 at iteration 100 and 3.9e-5 at 200, and the step flips at
iteration 244. Two controlled runs confirm it. Native's bits at exactly those 8
calls make `flatedge`'s 62090-line trace identical, and with macOS's real
`pow` behind a Node-API addon, 288 of the 292 ids that did not pass have
bit-identical traces (the other 4, all `overlap=false`, differ only at
`xfinal`). Operation order and fusion in the solver, multilevel, quadtree and
sparse code were ruled out. This is host libm, accepted under A1 (see the `pow`
item in the list of known gaps below); `src/` did not change, so the counts
stay at 632 of 929. The macOS-only experiment reached about 923 of 929, which
measures the oracle's `pow` and is not something the library can do on every
host. `Math.pow` in the repulsive force passes 153 of the 292 but regresses 6
ids that pass today, so it was not applied. The table's sfdp row equals
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md)'s:
3 diverged plus 291 accepted gives the 294 at graphviz 16.1.3, and one id
(`linux.x86-neatosplines_neato1`) is listed there as oracle-nondeterministic.

The class acceptance below formalizes the exonerated set; live counts in
the per-engine dashboards
([`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md),
[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md),
[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md)).

**A1-drift class acceptance (iterative engines, computed membership).**
<a id="a1-drift-iterative-engines"></a> `test/corpus/accepted-divergences-engines.json`
carries one `"A1-drift"` **class** entry per iterative engine (`neato`,
`fdp`, `sfdp`) — `{ class: true, attributionFile, ref }` — distinct from the
per-id entries used by the `circo`/`twopi`/`osage` tracks above (D2,
`plans/iterative-parity-campaign/decisions.md`). Unlike a per-id entry, class
membership is never hand-enumerated in the registry: `parity-report.ts`
computes it at report time from the matching `attribution-<engine>.json`
(T1's injection-attribution harness, `test/corpus/attribute-divergence.ts`)
— every diverged id whose native pre-routing `ND_pos` was injected into the
port and re-compared conforms at ±0.5 gets `verdict: 'drift-exonerated'` in
that file, meaning the two engines' iterative solvers converged to
numerically different but each internally consistent layouts (a floating-point
accumulation difference per the A1 characterization above, not a port routing
or emission bug). Per-id evidence — bucket shape, base vs. injected diff
count, uniform-translation/mirror detection — lives in the attribution
artifact itself, not duplicated into this doc or the registry (D2). An id
that later starts passing outright, or whose re-attribution changes verdict,
drops out of the class automatically on the next report regen — no stale
acceptance edit required, and no guard-test failure. Engines whose
`attribution-<engine>.json` has not been generated yet render the class as
"attribution pending" with zero members, identical to having no acceptance at
all — the class entry is allowed to precede its data (see
`test/corpus/accepted-divergences-engines.test.ts`).

<a id="a2-text-measurement-font-metrics-label-driven-layout"></a>

### A2. Text measurement (font metrics) → label-driven layout — CLOSED

**Status (2026-07-01): closed.** No corpus id is accepted under this class
any more; the section is retained as historical documentation of the
mechanism and of the injectable-`TextMeasurer` seam that neutralized it.
Successive text-measurement fixes (the `EstimateTextMeasurer` cutover,
font-aware vertical metrics, the non-ASCII UTF-8-byte fix) resolved nearly
every label-driven layout divergence that used to live here. **`proc3d`** —
the former canonical A2 example — is fully **`conformant`** on all three
corpus dirs (`graphs-`/`share-`/`windows-proc3d`): matching bbox, zero
path-data diffs, zero label-anchor diffs.

**The last members retired (2026-07-01).** The **`NaN` family**
(`graphs-NaN` / `share-NaN` / `windows-NaN`) was carried here long after its
node geometry already matched C exactly (76/76 reference points). Its real
residual — 8 straight-edge endpoints on four opposing 2-cycle pairs
(`Target↔TThread`, `Interp↔InterpF`, `Event↔Target`,
`AtomProperties↔NRAtom`) shifted 6–14 pt — was re-diagnosed and turned out
to be **no font-metric effect at all**, but two port defects in dot's
multi-edge routing (mission `plans/fix-nan-a2-retire/`,
`.agent-notes/nan-edge-endpoint-diagnosis.md`):

1. **Opposing-pair lane order.** The port re-sorted each parallel-edge
   group by original creation seq before assigning Multisep lane offsets; C
   assigns lanes in the edgecmp collected order (MAINGRAPH forward rep
   first, AUXGRAPH reversed member second — `dotsplines.c:419`,
   `make_regular_edge:1885-1907`). A 2-cycle whose reversed member was
   declared first drew each edge on the other's 18 pt corridor.
2. **Spurious flat-adjacency on cross-rank merged edges.** `markAdjacent`
   marked `ND_other` entries without C's same-rank guard
   (`flat.c:272-276`), letting `groupSize`'s flat-adjacent short-circuit
   swallow portcmp group breaks.

With both fixed faithfully, the family is **`conformant`** on all three
dirs (per-element: nodes 0, edges 0 differing), and the same mechanism
closed `42`, `clust2`, `ngk10_4` (structural-match → conformant) and moved
`b124` from diverged to structural-match — all on 2-cycle/parallel pairs.

**Both survey sides run the same estimator — measurement is neutralized.**
The native `dot` oracle runs under a headless `GVBINDIR`
(`test/corpus/gen-headless-gvbindir.sh` → `/tmp/ghl1613-carried`) that symlinks only the
`core` and `dot_layout` plugins — no `gd`/`pango`/`quartz` text-layout plugin.
With that slot empty, graphviz falls back to its built-in
`estimate_textspan_size`. The TypeScript port's `EstimateTextMeasurer`
(`src/common/textmeasure.ts`) is a faithful port of the same routine and is
the Node default, resolved by `createMeasurer()`
(`src/common/textmeasure-factory.ts`). **Both sides of every parity
comparison therefore measure text with the identical estimator** — real
FreeType/pango glyph advances never enter the comparison. This is why a
verdict regression here points at layout code, not at a font, and it is why
fixing the estimator's own bugs (UTF-8 byte counting, vertical-metric
font-awareness) closed most of this class outright rather than merely
narrowing a font-metric gap.

**The injectable `TextMeasurer` seam.** This neutralization is only possible
because text measurement is a deliberate seam, not hard-wired into either
engine. `TextMeasurer` is a one-method interface (`measure(text, font, size,
flags) → {w, h, …}`) dependency-injected into every label-sizing call site —
`polyInit`, `recordInit`, `initEdgeLabels`, and `makeNodeLabel` each take the
measurer as a parameter; nothing measures text through a global. It is
pinned for tests/CI via `setTextMeasurer(...)` or `GV_TEXT_MEASURER=estimate`.
The seam also lets a residual be *proven* measurement-only: feed the port the
exact widths C measured (captured from the oracle) and check whether layout
then reproduces C exactly. That experiment is what originally licensed the
A2 verdict for `proc3d` (see the historical appendix below) — the technique
remains valid. Its inverse retired the class: because measurement was
provably neutralized on both survey sides, the `NaN` edge residual could not
be a font-metric effect, which forced the re-diagnosis that found the two
routing defects above.

::: details Historical analysis (superseded 2026-06-30) — retained for the record
The material below describes an earlier state of this class, before the
`EstimateTextMeasurer` cutover, font-aware vertical metrics, and the
non-ASCII UTF-8-byte fix closed most of it. It no longer describes current
behavior — kept only so the reasoning that led here is not lost. In
particular: (1) the "native C" width numbers in the measurement table below
are **FreeType** values from a real-font rendering path; the parity survey
never exercises that path — both sides run `estimate_textspan_size` (see
above) — so the table does not reflect how parity is currently measured; (2)
the overlay figures and golden/ours renders below depict a **non-corpus**
`proc3d` (`graphs/directed/proc3d.gv`, ~2620 pt) that is not part of the
parity survey; the corpus `proc3d` variants are now conformant with zero
diffs, so there is no overlay to show for them; (3) the `NaN`/`ratio=compress`
node-x narrative below is superseded — current measurement shows all 76 node
points match exactly, so the width-error → node-shift chain it describes no
longer holds for `NaN`.

**`NaN` under `ratio=compress` (historical).** The
`NaN.gv` family (`orientation=landscape; ratio=compress; size="16,10"`) was an
A2 case whose verdict at the time landed at *diverged* rather than
*structural-match*. The compress x-network-simplex path was faithful — every
constraint input matched C (width-constraint value, `containNodes` minlens,
aux-edge counts 471/wt 1612, `lrBalance`, and rank orders all identical)
*except* the half-widths of 9 nodes, which the measurer reported 0.5–1.03 pt
wider than C. `ratio=compress`'s weight-1000 packing made the normally-slack
left-to-right separation constraints **binding**, so that sub-pixel width
error — invisible without compress — surfaced as a −3..−5 pt interior
x-shift. That shift tipped the `Target<->TThread` straight spline 0.55 pt
past a node-box wall, so the router bent it into an extra bezier piece (7
pts vs C's 4) — a *structural* delta, hence *diverged*. Forcing the 9 widths
to C's values reproduced C exactly (node-x 53/76→0/76 off; spline 7→4 pts),
confirming the residual was 100% upstream font metrics, not the compress or
spline code, **for that former divergence**. Full evidence (with a visual
golden-vs-ours side-by-side + the 4-vs-7-point spline delta overlay):
`plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html` (prose
writeup: `…/nan-compress-xcoord.md`).

**Font-metric measurement example (historical — FreeType vs estimate).**
Native Graphviz, when run with a real text-layout plugin (not the headless
oracle used by the parity survey), measures text with FreeType/libgd glyph
advances. The port's `EstimateTextMeasurer` does not replicate a glyph
rasterizer. For most strings the two agree exactly; for some, they differ by
a fraction of a point. Measured example — Times-Roman 14 pt, the string
`"/home/ek/work/src/lefty/lefty.c"` (31 chars):

| | width |
|---|---|
| native C (FreeType) | 176.00 pt |
| @knowvah/dot-engine (estimate) | 176.75 pt |
| delta | **+0.75 pt (+0.43%)** |

The same node's other label line, `"93736-32246"`, measured **identically**
(96.00 pt both) — the error is string-dependent and accumulates per glyph,
not a uniform scale factor. This FreeType-vs-estimate gap is real but is
**not** what the parity survey measures (both sides run `estimate`); it would
only matter if @knowvah/dot-engine output were compared against a real-font C
rendering outside this survey.

**Downstream effect on the former `proc3d` divergence (historical).** Label
width feeds node size, which feeds layout:

1. A wider label → a slightly wider node box (for an *ellipse* node, width is
   further scaled by √2, so +0.75 pt of text → +0.53 pt of half-width).
2. Node half-widths set the left-to-right separation constraints of the
   x-coordinate network simplex; those constraints are `ROUND()`-ed to
   integers, so a sub-pixel width change can tip a constraint from *N* to
   *N+1*.
3. The network simplex then selects a different — but equally optimal —
   integer x-assignment, shifting some node x-positions by 1–2 units.

For the non-corpus `proc3d.gv` (`graphs/directed/proc3d.gv`, ~2620 pt, not a
parity-survey member), that produced a **≤ 3.55 pt** difference in x-extent
(**0.13%**), overlaid below — **green = native C `dot` (golden), red =
@knowvah/dot-engine (ours)**:

![proc3d golden-vs-ours overlay: green = C, red = @knowvah/dot-engine](/img/proc3d-overlay.svg)

Zoomed in, the fringe appeared almost entirely on the long file-path oval
labels:

![proc3d overlay, zoomed on the wide path-label ovals: green = C, red = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| Golden — native `dot` | Ours — @knowvah/dot-engine |
|---|---|
| ![proc3d rendered by C Graphviz](/img/proc3d-golden.svg) | ![proc3d rendered by @knowvah/dot-engine](/img/proc3d-ours.svg) |

The standalone write-up (root cause, per-metric numbers, reproduce command)
is on its own page:
[**proc3d — the canonical A2 font-metric divergence (historical)**](/divergences-proc3d-a2).
That page describes a resolved divergence on a non-corpus input; the current
corpus `proc3d` variants are conformant.

**Why this was accepted at the time.** Byte-matching FreeType's per-glyph
advances across every font and string would have required replicating its
metric tables, hinting, and rounding — large, fragile, and still not
guaranteed exact. The text measurer is a shared primitive: every label in
the corpus flows through it, so a fix aimed at one string risked regressing
others for a sub-perceptual reward.
:::

### A3. `hypot` tie-break in spline routing (`dot`) — CLOSED

**Status (2026-10-12): closed.** No corpus id is accepted under this class
any more; the section is retained as historical documentation of the
mechanism. The former members (`2368`, `graphs-b100`, `graphs-b104`, `241_1`,
`2413_1`, `2413_2`, `graphs-decorate`, `2371`) are all **`conformant`** in the
fresh sweep (`test/corpus/parity-probe.json`).

**Mechanism, and what closed it.** The spline fitter (`Proutespline` ->
`findMaxDev`, `src/pathplan/route.ts`) splits a fitted bezier at the interior
route point of maximum deviation. On a geometrically symmetric channel the
candidate deviations differ by ~1 ULP, so the winner is decided by last-bit
arithmetic. The port had been attributed an irreducible gap ("Apple `hypot`
matches no portable `hypot`") and compensated with a tolerant,
translation-equivariant tie-break. That attribution was disproved: the tie is
decided by C's *exact* arithmetic, which is reproducible. Commit `cdf597bc`
(`fix(pathplan): split splines at C's max-deviation point bit for bit`) ported
it: libm `hypot` for the distance (`route.c:448`), C's strict `>` comparison
(`route.c:139`), and clang's `fp-contract` fusion of the bezier evaluation
(`route.c:137-138`), the `mkspline` determinants (`route.c:181-183`), `dot`
(459), `normv` (413), `B01` (488) and `B23` (494). The tolerant tie-break is
gone; the `241_0` knot is pinned in C's routing frame, because C is not
translation-equivariant on such ties. This closed `2368`, `2371`, `2413_1`,
`2413_2`, `graphs-b100`, `graphs-b104` and `graphs-decorate`. At graphviz 16.1.1
`2368` diverged again for an unrelated reason, native's `flat_reorder` change
([#158](#pending-16-1-1-ports)); it is conformant again now that the change is
ported.

`241_1` was not a `hypot` tie: it was closed by `87347711`
(`fix(dot): match port-less edge endpoints in flat-adjacent aux layout`). C
groups every adjacent flat edge sharing a main edge into one
`make_flat_adj_edges` call and tests for ports across the whole group, so a
port-less sibling of a ported edge is routed through the aux graph. The port
split the group by port presence and routed the sibling through
`makeSimpleFlat`, whose clip lands at a different `bezier_clip` point
(54.28 vs native 54.46).

Both fixes were verified by fresh corpus sweeps with zero regressions
(journal rows "T5 land" and "T6 land",
`plans/plantuml-tracker-2/decision-journal.md`).

**Evidence before the fix (historical).** `2368` was the reference member.
Its `376->76` arc split toward the opposite corner from C; the graph and the
pre-fix C and port paths of that arc are kept for the record.

::: details Graph definition (`2368.dot`)
```dot
digraph G {
  compound=true;
  concentrate=true;
  node[shape=box,fontsize="8",color="#909090",height="0.1"];
  edge[style="dashed",fontsize="8",color="#808080",arrowsize="0.5"];
  line7[label="#7"];
  {rank=same; line7;136;}
  line7 -> 136[style=invis];
  line11[label="#11"];
  line7 -> line11[weight=100,style=invis];
  {rank=same; line11;16;}
  line11 -> 16[style=invis];
  line16[label="#16"];
  line11 -> line16[weight=100,style=invis];
  {rank=same; line16;76;376;256;196;436;316;}
  line16 -> 316[style=invis];
  316 -> 76[style=invis];
  76 -> 376[style=invis];
  376 -> 256[style=invis];
  256 -> 196[style=invis];
  196 -> 436[style=invis];
  76 -> 376[label="from1"];
  376 -> 76[label="to1"];
  16 -> 76[label="ignore"];
  196 -> 376[label="from2"];
  376 -> 196[label="to2"];
  136 -> 196[label="ignore"];
  256 -> 436[label="to2"];
  256 -> 376[label="to1"];
  256 -> 316[label="as"];
  436 -> 256[label="from2"];
  376 -> 256[label="from1"];
}
```
:::

```
C    376->76 : M273.31,-4.56 C268.33,-3.14 263.11,-1.9  258.11,-1.15 250.49,0     242.34,-0.98 234.83,-2.8
port 376->76 : M277.29,-4.51 C268.27,-1.69 257.65,0.32  247.89,-1.15 244.92,-1.59 241.88,-2.21 238.85,-2.94
```


### A4. Oracle in an acknowledged-broken state (the init_rank / pathplan family)

> **Since graphviz 16.1.2 the oracle writes nothing for this family.** `dot` now
> skips rendering when layout reports an error, so `1939`, `2470`, `2471` and
> `2796` are oracle errors in the survey, not conformant or
> diverged rows; `1435` is unaffected. The port still renders them as described
> below. See [16.1.2 render skip](#render-skip-16-1-2). The text below describes
> the state up to graphviz 16.1.1.
>
> **`graphs-structs` is no longer a member.** A rounding error put the end point
> of its record-port edge outside of the routing polygon. The carried oracle
> takes that point since graphviz!5265 ([U12](#u12)): it routes the edge, and
> the port equals it since [#450](https://github.com/knowvah/dot-engine/issues/450).
>
> **`1581` and `2825` are no longer members.** Each has a node in a cluster and
> in a rank set declared after it, which broke the cluster's ranks.
> graphviz!5195 fixed that cause ([U2](#u2)). The carried oracle has the fix and
> the port follows it since [#376](https://github.com/knowvah/dot-engine/issues/376): both
> graphs lay out without an error, and the port equals native. What is said
> about them below is the state before that fix.

**Affected (graphviz 16.1 sweep):** `1435` (structural-match, maxΔ 0.39 on
one spline control point; was 503 against the 15.x oracle — the drop was not
bisected) and `1581` (diverged: top-level child count 39 vs 22, maxΔ 0).
Family members `1939` and `2825` are **conformant** and carry no entry, and
`2470` and `graphs-structs` joined them 2026-07-11 (both collapsed to
conformant after the ortho adjacency-spill/chancmpid, fmadd
`polylineMidpoint`, and half-even tie-rounding fixes landed — the port now
reproduces the oracle's recovery output exactly, including the identical lost
edges); their acceptance entries are retired. **`2796` and `2471` joined them
at graphviz 16.1** (both `conformant` in the fresh sweep, acceptance entries
retired): the port and the 16.1 oracle now agree on the `init_rank` recovery
output including the lost edges. The cause was not isolated by a bisect (the
16.1 dotgen port `3cfbf55c` and the lost-edge consumption fix `5b6b9bfc` are
the candidates); the `init_rank` description below is kept as the mechanism of
the class, and the two ids are pinned as conformant by the parity sweep.

`1581` and `2825` were crash-recovery cases (fix-element-count-bucket
mission): fuzzer/degenerate inputs where the upstream tests assert **only**
that dot does not crash (`test_1581`: no ASan violation; `test_2825`: no
crash when `rebuild_vlists` returns -1). C hits an internal `Error:`
(`install_in_rank` / `rebuild_vlists: lead is null`) and its recovery
discards layout content; the port reaches the **identical rankset-deletion
decisions** (warning parity verified: the same node/graph names in
`mark_clusters`' "already in a rankset" warnings, cluster.c:317-320).

`2825` is now fully closed. The fix-2825-rebuild-vlists mission (post-1581)
first closed the gap one layer: the port reaches C's *exact* internal-error
state — byte-identical stderr including message order
(`Error: rebuild_vlists: lead is null for rank 1` then the unprefixed
`agerr(AGPREV, ...)` continuation `concentrate=true may not work
correctly.`) — with `dotLayoutPipeline` correctly propagating
`dot_position`'s failure to skip `dot_splines`/`dotneato_postprocess`,
matching C's `dotLayout` (`if (r != 0) return r;` after `dot_position`,
dotinit.c:322-325). A follow-up (part 2) then closed the remaining
render-layer gap: C's `emit_node` gates every node on `node_in_box(n,
job->clip)` (emit.c:1806-1809), and on this abort path `job->clip` is
degenerate because `GD_bb` was never set by `set_aspect` (inside the
skipped `dot_position` tail) — so C emits *zero* nodes, only the (also
degenerate) cluster frames. The port ported that same `node_in_box` gate
(`src/gvc/device.ts:renderNode`, using `job.bb`/`job.pad` as the
single-page-equivalent of `job->clip`) and stopped recomputing a
plausible bbox from live node positions when `g.info.bb` is unset
(`src/gvc/device.ts:render`, `job.bb = g.info.bb` verbatim, mirroring
`init_gvc`'s `gvc->bb = GD_bb(g)`, emit.c:3272) — every layout engine
already sets `g.info.bb` itself before `render()` runs on every non-abort
path, so this is byte-identical on healthy graphs and only changes output
on this abort path. `2825` is now `conformant` (4-element output,
byte-identical to the oracle). See
`.agent-notes/2825-rebuild-vlists-abort.md` for the full mechanism trace
of both parts. `1581` never reaches the inconsistent state at all (a
*different* upstream cluster-window bug, not `rebuild_vlists`), so it laid
out its surviving graph in full; that gap closed with
[#376](https://github.com/knowvah/dot-engine/issues/376). The oracle output
on `1581` was recovery debris with no upstream-defined semantics. Evidence:
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md). On
every one of these inputs it is the **C oracle** that is broken, by
graphviz's own account: `2471`, `1939` and `1435` are
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
upstream (issues
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471),
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939),
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435), cf.
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)); the only fix
attempt, [draft MR !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849),
remains an unmerged draft (last edited 2026-03-20). `graphs-structs` was the
ancient record-routing loss class (#102/#242/#274/#1323) that stable
graphviz 15.0.0 renders correctly — a dev-build oracle regression, fixed by
graphviz!5265 ([U12](#u12)).

**What C does.** On the `init_rank` members (`2796`, `2471`, `1939`),
native dot's x-coordinate auxiliary graph closes a directed cycle through
cluster wall-constraint edges; its
[`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
cannot scan every node, prints `Error: trouble in init_rank`, and the
layout proceeds from that recovery state — on `2471`/`2796` ending in
`Pshortestpath` triangulation debris and lost edges. On `1435` and
`graphs-structs` the broken stage is pathplan itself (ear-clip
triangulation dead ends; a lost record-port edge).

**Inputs verified, then made faithful (this is the load-bearing part).**
The `verify-oracle-bug-family` mission
([brief](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md))
dumped the constraint graph both sides feed network simplex, line-by-line,
for every family member — and found the port's earlier "clean" behavior on
this family came from **four genuine port defects**, all fixed:

1. `flatEdges` skipped C's
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333)
   call, leaving cluster rank windows stale after flat-label vnode
   insertion (this alone made the port lose **9** edges on `2471` where C
   loses 6).
2. The same-`group` edge penalty fired on self-loops instead of
   same-non-empty-group endpoints
   ([`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66)).
3. `CL_CROSS` used C's `_WIN32` value 100; the oracle platform uses 1000
   ([`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141)).
4. A triangulation dead end aborted `Pshortestpath` instead of C's
   warn-and-continue + straight-line fallback
   ([`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333)).

Post-fix, the family's NS constraint dumps are **line-identical** to C
(253 rank2 calls on `2471`; all calls on `1939`/`1435`/`graphs-structs`),
and the port follows C through the acknowledged-broken recovery: same
lost edges (`3->16` on 2796; the identical 6 on 2471), same element trees.
`1939` became fully conformant. The residual numeric deltas (and 1435's
differing pathplan debris) are behavior *inside* the recovery state, which
project policy deliberately does not chase.

**`2723` (segfault; pinned, not chased).** Native `dot` segfaults (exit 139)
on `tests/2723.dot` (undirected, `rank=same` groups, labeled edges), so C has
no output to match. Upstream
[issue #2723](https://gitlab.com/graphviz/graphviz/-/issues/2723) is open and
`tests/test_regression.py:test_2723` is `xfail`. The port throws
`InternalError` (`INTERNAL_ERROR`, with a `TypeError` cause from
`src/layout/dot/flat.ts:flatLabelYpos`, where `rank[r-1]` is undefined). With
no correct oracle the honest failure stands and the port is not changed;
`src/layout/dot/flat-2723.test.ts` pins it. Update that test if upstream fixes
the issue.

**Policy note.** The earlier A4 stance ("the port meets the issue's
expectations; do not replicate") was based on the belief that the port's
acyclic aux graph came from a benign local variant. It did not — it came
from defect (1), which demonstrably mislaid `2471`. Faithfulness to the C
source won: the port now reproduces C's acknowledged-broken outcomes from
verified-identical inputs, and every entry here should be **re-measured
when upstream fixes the corresponding issue** (the oracle output will
change; expect these ids to light up as regressions at that upgrade — that
is by design, not rot).

**Evidence.** Per-id comparison pages (side-by-side renders + evidence
records):
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md),
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md),
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md),
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md),
[`2796 post-fix addendum`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
(pre-fix baseline preserved at
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)).
Diagnosis artifacts: `.agent-notes/2471-stale-cluster-windows-missing-reset.md`,
`.agent-notes/1939-group-penalty-clcross-misports.md`.

### A5. Invalid input bytes (encoding representation)

**Affected:** none on the survey since #207. `1367` was the one entry
(diverged, maxΔ 0, one structural diff); it is **conformant** now and its
acceptance is retired. What stays under A5 is the string API's own limit and
the two paragraphs below it.

**What differed.** `1367` holds a naked UTF-8 trail byte (`0x80`) inside a
node name. C treats naked trail bytes 0x80–0xBF as "valid characters
representing themselves" (`lib/common/utils.c:htmlEntityUTF8`, no warning),
and node-name `<title>` text bypasses charset conversion entirely (`agnameof`
bytes flow straight to `gvputs_xml`). The oracle SVG therefore contains the
raw byte and is **not valid UTF-8** despite its declared encoding. The
corpus harness used to decode such a file as Latin-1 (`0x80 → U+0080`), so
the port emitted well-formed UTF-8 (`\xc2\x80`).

**How it was closed.**
[ADR-0005](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0005-byte-faithful-input.md)
gives the port C's byte model. `parse` takes the file's bytes as a
`Uint8Array`; a byte that is part of no well-formed UTF-8 sequence is carried
as one unpaired low surrogate (U+DC00 + byte), measured as one byte, and
written back as that byte by `encodeBytes`. The corpus workers now read and
write bytes, so the same change closed the rest of the family: `1472`
(label widths, the xdot `T` byte count, both Latin-1 fallback warnings; byte
equal to native on `-Tdot` and `-Txdot`), the `graphs-b56` `plain` rows on
seven engines, and the `share-Latin1` and `windows-Latin1` `json` rows.

**What a string still cannot do.** `renderSvg`, `tryRenderSvg` and
`renderSvgAsync` take a string, and so does `parse(string)`. A string has no
way to say "the byte `0x80`": U+0080 is the valid two-byte sequence
`C2 80`, and that is what the port measures and writes for it. A caller that
needs native's result for a file that is not valid UTF-8 gives `parse` the
bytes. This is the API's contract, not a divergence on any corpus row. The
other residual cases are listed in ADR-0005: a well-formed multi-byte
sequence in a `charset=latin1` byte input (C converts it byte by byte, the
port keeps the character), and HTML-like labels that hold invalid bytes.

**HTML `SIDES` warnings show a byte as a character.** `sidesfn`
(`lib/common/htmllex.c`) warns once for each byte of the value that is not
`l`, `t`, `r` or `b`. It prints the byte with `%c` and its signed `char`
value with `%d`. For a non-ASCII letter (`é` is `0xC3 0xA9`), native writes
two lone bytes, so its stderr is not valid UTF-8 either. The port prints the
same two warnings with the same numbers (`-61`, `-87`). Because its warnings
are JS strings, it shows each byte as the character with that Latin-1 code
point (`Ã`, `©`). #207 left this as it was (out of its scope).

**Some numeric character references in labels keep their character.**
`htmlEntityUTF8` (`lib/common/utils.c`) writes a reference's value as one to
three bytes itself. For `&#127;`, `&#2047;`, a surrogate (`&#55296;` to
`&#57343;`) and any value above `0xFFFF` (`&#128512;` gives `FF 98 80`),
those bytes are not valid UTF-8, and native writes them as they are. The
port writes the character the reference names (U+FFFD for a surrogate).
Text width is estimated per byte, so the label's width can differ as well.
HTML labels are not affected: expat decodes their references to valid UTF-8.
The byte model could now hold native's bytes, but writing them would change
the output of string input, which the ruling on #207 excluded; the question
is [#339](https://github.com/knowvah/dot-engine/issues/339).

**A raw DEL under `charset=latin1` keeps its one byte.** `latin1ToUTF8`
(`lib/common/utils.c`) writes a value as one byte only when it is below
`0x7F`, so in a `charset=latin1` graph native writes the byte `7F` as
`C1 BF`, which is not valid UTF-8. The port keeps U+007F, as it does for
`&#127;`, on string and byte input alike; it is the same question, #339.

**Evidence.** For `1367`, the pre-#207 state:
[comparison page](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)
(side-by-side render + evidence record). For the closure: the reach-row
table in
[`plans/issue-207-byte-input/harness/survey-head.md`](https://github.com/knowvah/dot-engine/blob/main/plans/issue-207-byte-input/harness/survey-head.md)
and the 45 oracle probes replayed by `src/common/html-entities.bytes.test.ts`.

---

### A6. `unsigned int` canvas overflow on degenerate input

**Affected:** none. sfdp `2556` (a NaN layout) equals native since
[#208](https://github.com/knowvah/dot-engine/issues/208); see [A6b](#a6b-degenerate-nan-layout). `1314`
— a fuzzer-derived input (`fontsize="991836031967s8"`) whose absurd font size
balloons the drawing to ~2.75e11 pt — is **conformant** at graphviz 16.1 and
its acceptance is retired: the port now narrows the page size the way the
native `ROUND` conversion does (`47f3165d`) and builds the page clip in
`setup_page` order (`da6c4a53`). The mechanism paragraphs below
describe the original difference.

**What happens.** C stores `job->width` / `job->height` as **`unsigned int`**
(`gvcjob.h:327-328`). The `ROUND(...)` of the huge point size (`emit.c:1249-1250`)
overflows 32 bits and wraps mod 2³², and the SVG backend emits it through a
**signed** `%d` (`gvrender_core_svg.c:258-259`) — so C prints
`height="-425618343"`. The port keeps the mathematically-consistent (unwrapped)
value. Every other value — node ellipse `cx/cy/rx/ry`, the root `translate`, the
polygon, the text `font-size` — is byte-identical; only the top-level `<svg>`
width/height differ.

**Why we don't chase it.** Replicating C's 32-bit integer overflow is not a
layout behavior worth porting, and the input is degenerate. Revisit if upstream
fixes the overflow (e.g. widens the field or clamps the size).

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. Degenerate NaN layout (`sfdp`, pathological `repulsiveforce`) — CLOSED

**Status (2026-11-30): closed.** `2556` equals native in `plain`, `plain-ext`,
`dot`, `xdot`, `svg` and `json` since [#208](https://github.com/knowvah/dot-engine/issues/208), and its acceptance is retired. The
section is retained as historical documentation.

**Class.** `repulsiveforce=100` (⇒ the repulsive force uses `pow(dist, 101)`)
drives the spring-electrical solver to **NaN in both engines**. The native
oracle itself emits all-`nan` node and edge positions and a degenerate bounding
box. What differed was only how each side wrote that layout out.

**Mechanism.** This section used to say that C rounds `NaN` to `int`. That was
wrong. `compute_bb` starts its box at `{INT_MAX, INT_MAX}` /
`{-INT_MAX, -INT_MAX}` (`lib/common/utils.c:596-597`) and grows it with `fmin` /
`fmax` (`expandbp` and `expandbbf`, `lib/common/geomprocs.h:45-66`), which
return the other operand when one is NaN. No node box and no spline point
enters the box, so it keeps its start values, and the translation by the
lower-left corner gives `bb="0,0,-4.295e+09,-4.295e+09"`. The port started at
±Infinity, grew the box with `Math.min` / `Math.max` (which return NaN), and
fell back to a zero box.

**Closed ([#208](https://github.com/knowvah/dot-engine/issues/208)).** The port's two copies of `compute_bb` use C's start values
and `fmin` / `fmax`, and compare for labels as `addLabelBB` does
(`src/common/compute-bb.ts`); `plain` prints `nan`, `inf` and `-0` as C's
`%.5g` does (`lib/common/output.c:71`). The edge draw ops this section also
listed no longer differed when #208 started: `xdot` differed in the `bb` and
the background polygon only. The same change gives native's NaN layout for
neato `mode=sgd` when a term's two nodes coincide (`lib/neatogen/sgd.c:223-225`
has no zero test; the port used to skip the term). One difference on such a
layout is open and not accepted: when every point of a labelled edge is NaN,
native aborts in `polylineMidpoint` (`lib/common/splines.c:1224`) and the port
returns output ([#344](https://github.com/knowvah/dot-engine/issues/344)).

**Port fixes that made this reachable (not chased-away — real bugs).** Before
these, the port could not even reach the degenerate state: (1) `armPow`
(`src/common/arm-pow.ts`) threw on any non-fast-path argument; it now ports ARM
`pow.c`'s full special-case branch so `pow(NaN, y) = NaN` like libm. (2)
`bezierClip` (`src/common/splines-geom.ts`) looped forever on NaN control points
because its convergence test was the naive negation of C's `while (ABS > .5)`
(equivalent for finite values, not for NaN); it now mirrors C exactly and
terminates on NaN. Both are C-faithful and affect only NaN inputs.

---

### A7. `round()` box-wall rounding boundary (`dot`)

**Affected:** `graphs-honda-tokoro` and (added 2026-07-28, new to the 905-item
universe) its `graphs/directed/` sibling `tree-graphs-directed-honda-tokoro`
(both structural-match, maxΔ ≈ 1 pt on the single edge `n012->n011`). The
sibling differs only by `samearrowhead` attrs, which do not touch this pair's
routing — its `n012->n011` geometry is byte-identical to the accepted id on
both the port and oracle sides, so the mechanism below transfers verbatim.

**What differs.** `maximal_bbox`'s head-corridor box wall lands at internal
x=90 in C versus x=89 in the port for the shared `samehead` port of the two
`n012->n011` parallels. The shared-port construction (`buildSharedPort`) and the
parallel grouping are both byte-conformant to C; the 1 px gap is purely a
`round()` rounding-boundary artifact — ~1e-14 of upstream floating-point noise
tips a value sitting exactly on a `.5` boundary to the neighbouring integer. The
port's `maximal_bbox` formula already mirrors C's exactly.

**Why we don't chase it.** `round()` is a primitive every routed edge in the
corpus flows through; nudging its boundary behaviour to match this one case is a
corpus-wide regression risk for 1 px on 2 edges — the same shared-primitive
constraint as the control-hull rounding noted in
`bbox-class-control-hull-vs-curve`. Full diagnosis:
`.agent-notes/honda-samehead-shared-port.md`.

---

### A8. `fp-contract`/FMA rounding vs. strict IEEE (`dot`) — CLOSED

**Status (2026-10-12): closed.** No corpus id is accepted under this class
any more; the section is retained as historical documentation. Both known
instances are **`conformant`**: `2620` (2026-07-11) and `2646` (2026-10-12).

**Decided at every site (2026-12-13, #336).** The oracle's own compiler output lists
every multiply-add that clang contracts. For each one in a C function the port has, a
ledger (`plans/issue-336-fma-contraction/harness/ledger/`) states what the port does: it
fuses it through `fma()` (`src/common/fma.ts`), leaves it plain because the product is
exact, or leaves it unfused where the oracle's vector main loop does. Calls to
`fmin`/`fmax` go through `src/common/libm-fminmax.ts`. `poly_init` was fused before
#336. What follows is history.

**Class.** clang arm64 compiles the oracle binary with `-ffp-contract=on`,
fusing selected multiply-add sequences into single FMA instructions; the
port runs on V8, which performs strict IEEE-754 rounding. On bit-identical
inputs the two disagree by 1-2 ULP at whichever expression the compiler
chose to contract. Two instances were known, at two different sites, with
two different amplification mechanisms:

- **2646** — the ULP arose inside `Proutespline`'s `points2coeff`/`solve3`
  cubic solve and directly flipped a spline-fitter root count.
- **2620** — the ULP arose in `poly_init`'s polygon vertex-extent loop
  (node sizing) and was amplified downstream by `ortho`'s faithful per-relax
  int-truncation into an equal-cost maze-corridor tie flip.

**Closed: `2646` (`0cc05181`, `fix(pathplan): mirror clang fma contraction in
spline intersection`).** Three smode long-edge legs (`edge2575`, `edge3905`,
`edge15467`) end on a barrier wall with a parallel tangent, so the
`splinefits` intersection cubic has a near-double root. `points2coeff`
builds that cubic through catastrophic cancellation; the oracle fuses
`route.c:397-398` and `solvers.c:43`, so the strict-IEEE port got a different
`solve3` root count, a spurious crossing and one extra `a`-halving (maxΔ
42.09). The earlier conclusion that this was irreducible ("software-FMA
emulation across the whole spline fitter", with a partial fix refuted) was
disproved: the contraction sites are finite and enumerable. The port now
mirrors every contraction in `points2coeff` (`route.c:397-398`),
`splineintersectsline` (371-372, 374, 360-361, 383-384), `solve3`
(`solvers.c:41, 43, 46`) and its inlined `solve2` (80, 85), and
`solve3`/`solve2`/`solve1` are re-ported to C's shape. All 42,432 captured
`Proutespline` calls of `2646` are bit-identical to the oracle (journal row
"T7 land"). Original diagnosis (still valid for the mechanism):
`plans/residual-cleanup/analysis/2646-fp-contract.md`.

**Affected (historical):** `2620` (was structural-match, maxΔ 585; 423 diffs
on 24 edge paths + 22 arrowheads). **Collapsed to conformant 2026-07-11**:
the faithful `sgraph` adjacency-buffer spill + `chancmpid` bidirectional
containment port (see `.agent-notes/ortho-maze-circo-rca.md`) removed the
divergence; the acceptance entry is retired and this section is kept as
documentation of the A8 class.

**What differs.** The `ortho` (`splines=ortho`) pipeline is byte-conformant
to C given identical inputs — proven by injecting C's exact maze input
(coordinates, `xsize`/`ysize`) into the port's ortho stage: 378/378 routed
segments come out byte-identical, so nothing in `src/ortho` is at fault.
The actual divergence is 1-2 ULP in the maze *input*: node `ysize` (and, by
within-rank accumulation, `ND_coord.y`) computed in C's `poly_init`
polygon vertex-extent loop (`shapes.c`), which under
`-ffp-contract=on` fuses `R.x += sidelength*cosx` into an FMA that is ~1
ULP larger than the port's strict-IEEE arithmetic (both sides implement the
arithmetically identical expression). `2620` has 173 fractional-width
polygon nodes; all show C ≥ port by 1-2 ULP. That ULP is amplified — not
introduced — by `ortho`'s Dijkstra relax, which faithfully truncates its
running distance per-step (`sgraph.c:165`, mirrored by the port as
`Math.trunc`) over weights derived from raw cell extents
(`maze.c:257`). The ULP-shifted geometry flips an equal-cost corridor tie
for 4 routed edges (paths + their arrowheads); the remaining diffs are
±1-track renumbering knock-on from those 4 flips.

**Why it was accepted then (shown by a controlled experiment; history).** A
standalone C harness varying only `-ffp-contract` reproduced both sides on
the divergent hexagon vertex: `-ffp-contract=on` → `310.29250168188713`
(matches the oracle), `-ffp-contract=off` → `310.29250168188707` (matches
the port), with the divergent operation isolated to vertex `i=3`
(`R.x=-0.50000000000000011` fused vs. `-0.5` unfused). A second
input-injection experiment (only variable: ortho input values) confirmed
the amplifier: feeding the port's own `orthoEdges` C's exact
`coord`/`xsize`/`ysize` collapses all 4 corridor divergences to 0 — the
ortho code has no defect, it is just sensitive (as C's own maze-cost
routing is) to a 1-2 ULP shift in its input.
This was accepted as a compiled artifact at the time; the port fuses it now.
Full diagnosis: `plans/ortho-2620-residual/analysis/2620-ortho-route.md`.

**Emulated exception (not accepted): `visibility.c:area2`.** One contraction
site IS reproduced bit-for-bit rather than accepted: pathplan's `area2`
compiles to `fnmul`+`fmadd` (exact first product − rounded second), so its
sign is not 0 for every point on a segment, not even for a query point
bit-equal to a segment endpoint. `src/pathplan/visibility.ts` fuses the same
product, and `src/pathplan/triang.ts:area2Sign` takes the sign: the plain
difference decides where plain and fused signs provably agree, and the fused
value does for the near-zero cases. Until graphviz!5265 ([U12](#u12)) the
function was `triang.c:ccw`, and `Pshortestpath` failed when that sign put an
end point outside of every triangle ("destination point not in any triangle"):
`makeMultiSpline` then fell back to plain routing for every coalesced 2-cycle.
Since [#450](https://github.com/knowvah/dot-engine/issues/450) an end point less than 1e-6 outside takes the nearest
triangle, on both sides.
<!-- Code review: the translated divergences pages still describe
triang.c:ccw and the pre-#450 routing failure as current; the stale banner is
the only signal. Revisit if the next translation pass skips divergences.md or
graphviz!5265 ships in a pinned release. -->

---

### A9. libm trig 1-ULP → CDT cocircular tie flip (`circo`/`twopi` multispline)

**Class.** V8's `Math.sin`/`Math.cos` are not bit-identical to Apple libm's
`sin`/`cos` (proven: 1-ULP disagreement at `2π·4.5/8`, one of the eight
ellipse-obstacle corner angles). V8's trig rounding also depends on the CPU
and Node version: at that angle Node 22–26 on arm64 return the 1-ULP-off
value, while Node 26 on x64 and Node 20 on arm64 return the correctly rounded
one. The walks and RCAs in this ledger ran beside the oracle on its macOS
arm64 host. `makeObstacle`'s circumscribed-8-gon corners
inherit that ULP, so the triangle router's input coordinates differ from the
oracle's by ≤6e-14. Symmetric layouts (equal-size nodes on a rank/ring) make
the router's quads **exactly cocircular** in real arithmetic, so the exact
incircle predicate sits on a knife edge: the input ULP flips its sign, the
constrained-Delaunay diagonal flips, and the corridor polygon that failed
`Pshortestpath` in the oracle ("destination point not in any triangle" →
plain-spline fallback) succeeded in the port (or vice versa). The resulting
splines differed by ~0.2–0.5pt. Since graphviz!5265 ([U12](#u12)) a corridor no
longer fails because rounding puts a vertex outside, so this effect of the class
is gone; a flipped diagonal can still choose another corridor. Sibling of the (now closed) **A3**/**A8**: an irreducible
floating-point portability constraint below C source semantics — matching
would require reproducing Apple libm's exact `sin`/`cos` rounding in JS.

**16.1 re-baseline.** The multispline corridor geometry was missing clang's FMA
contraction (ellipse-corner radicand, `mkCtrlPts`, `DIST` = sqrt(fmadd), the
`line_intersect` dot); `f66ac638` (`fix(neato): mirror fma contraction in
multispline routing geometry`) mirrored it. twopi and neato `241_0` — which
this class had attributed to the cocircular tie below — went **conformant**
(acceptances retired), and sfdp `42` turned out to have no tie at all (it is A1
drift, see [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)). fdp `241_0`
went **conformant** later, after a second port-side fix to the triangulation
(face vertex order after an edge swap; see the fdp paragraph below). circo
`241_0` went **conformant** with `fix(T28): use host libm cos/sin for the
ellipse obstacle 8-gon`: on arm64, V8's `Math.sin(9π/8)` is 1 ULP off the
correctly rounded libm value, which moved one corner of every ellipse obstacle
and flipped the corridor (acceptance retired). The port now reads all nine
corner values from a host-libm table, so the result no longer depends on the
runtime's `Math.sin`. sfdp `241_0` was re-diagnosed by the
same task and is now A1 (see the sfdp paragraph below).

**Affected:** `2343`, `2239`, `share-b29`, `windows-b29` (twopi,
1–2 edge-label position diffs each — the libm 1-ULP arises in
`poly_init`'s unit-vertex trig (`hypot`/`atan2`/`sin`), puts one node's
computed height a ULP past the min-size clamp the oracle lands on
exactly, and cascades through `floor()` in the xlabel R-tree load into a
single label-candidate flip. A correctly-rounded-hypot fix was tried and
REFUTED: it fixed `2343` but regressed `2168_3`, whose octagon sizing
flows through the same call where the oracle's value is NOT the correctly
rounded one — no deterministic hypot policy matches the oracle on both).
`2168_1` originally sat in this class but became
conformant once the port emulated the oracle's fp-contracted `ccw`
(pathplan `triang.ts`): its corridor failure was governed by the FMA'd
`pointintri` vertex-endpoint rejection, which the port reproduced
bit-for-bit, so the CDT-diagonal ULP tie no longer surfaced there. Since
graphviz!5265 ([U12](#u12)) the corridor does not fail on either side, and
`2168_1` equals native on neato, circo, fdp and sfdp.

**Why accepted (irreducibility proven by a controlled experiment).** The
CDT itself is exonerated: the port's `mkSurface` is a faithful port of GTS
0.7.6's incremental insertion (`cdt.c`: 1→3 split + recursive
`swap_if_in_circle`, constraint edges pre-created and unswappable,
`remove_intersected_*` + `triangulate_polygon` constraint enforcement), and
a standalone C harness linking the **real GTS library** and fed the port's
bit-exact router inputs reproduces the port's triangulation face-for-face
(2168_1: 22/22; 241_0: 185/185). Exact-rational evaluation of the incircle
determinant on the two input sets confirms the sign flip (+1 with the
port's inputs, −1 with the oracle's). The residual variable — the 1-ULP
trig difference — was isolated by comparing `Math.sin`/`sin` bit patterns
directly.

**Engine-track acceptance (`accepted-divergences-engines.json`).**
<a id="a9-engine-track-twopi-circo"></a> The twopi/circo **xdot engine
tracks** (`parity-twopi.json` / `parity-circo.json`, native `dot -K <engine>
-Txdot` oracle, `test/corpus/engine-walk.ts`, semantic draw-op comparison at
±0.01 — see `test/golden/compare-xdot.ts`) surface this same mechanism
independently of the dot-engine SVG survey cited above: twopi `2239` (1
draw-op diff — the `_ldraw_` edge-label text-position flip, the same
`poly_init` unit-vertex trig ULP cascading through the `floor()` xlabel
R-tree chain; `2343`, `share-b29` and `windows-b29`, originally accepted
under this entry, were *fixed* 2026-07-11 by the faithful fmadd contraction
in `polylineMidpoint` — see the b29-family paragraph below) and circo `241_0` (41
draw-op diffs, Δ≈0.2pt on edge `1->2`'s routed bezier — the same
CDT-diagonal corridor flip; decision journal, 2026-07-10 "CDT rewritten as
faithful GTS port; 2168_3 outline-ring obstacle; 56/osage bb clobber; A9
filed" entry; **retired 2026-10-23** — conformant since the port takes the
host libm `cos`/`sin` for the obstacle 8-gon, see the 16.1 re-baseline above). Accepted at the engine-track level via
`test/corpus/accepted-divergences-engines.json`, joined into
`PARITY-twopi.md`/`PARITY-circo.md` by `parity-report.ts` — the same join
`accepted.ts` performs for the dot-track `PARITY-dot.md`.

**circo `2475_2` and `2095_1` — closestNode hypot tie (fixed).** In one 28-node
component of this 10762-node graph, circo's `getRotation`
(`circpos.c:73-92`) picks the block node closest to the layout origin via
`hypot` to decide the sub-block's rotation. Two cocircular nodes are
effectively equidistant; V8's correctly-rounded `Math.hypot` and Apple
libm's `hypot` round that distance 2 ULP apart, which flips the strict `<`,
selects a different node, and rotates/reflects the sub-block ~20° (18 nodes
move, max 296.7pt; the other 10744 nodes are bit-identical, as are the
block tree, circle order, and every `centerAngle`). `2095_1` hit the same
tie (2197 draw-op diffs, three rigid block rotations). Both were accepted
until 2026-10-16, when the closest-node search switched to the port's
bit-exact model of Apple's `hypot` (`src/common/libm-hypot.ts`); both now
conform. Standalone repro: `.agent-notes/circo-2475-590-repro.dot`; full RCA:
`.agent-notes/circo-b81-2475-rca.md`.

**twopi `2470` — radial-coordinate ULP amplified by the xlabel R-tree.**
(History since graphviz 16.1.2: `2470` left every engine walk with
[the render skip](#render-skip-16-1-2), and its registry entries are retired.
Native `twopi` still renders it.)
2470 is a 140-edge graph whose HTML `<table>` edge labels cluster on
near-coincident radial anchors. In the neato family, edge labels are placed
as external labels by the greedy xlabel placer (`label/xlabels.c`), which
picks the least-overlapping candidate corner via a Hilbert-ordered R-tree.
The port's splines and node coordinates match the oracle to emission
precision (zero spline/node/bbox diffs even at 1e-7), but one node's radial
`ND_coord.y` differs by ~2 ULP (Apple libm `sin`/`cos` vs V8 `Math`) — far
below the conformance bar, yet it straddles the `floor(pos.y − sz.y/2)`
boundary at exactly 0 in `objplpmks`, flipping that object's R-tree rect by
one unit. The Hilbert-order/tree-grouping change makes `RTreeSearch` prune
a different branch, so ~140 labels each snap to the neighbouring candidate
corner (each diff a fixed (+width, −line-height) step). The placer, object
order, rect rounding, `CombineRect` (which faithfully mirrors C's min-min
quirk), and the int32 Hilbert key were each verified faithful; the
divergence is the upstream radial-trig ULP, irreducible for the same reason
as twopi `1855`. Accepted 2026-07-11; full RCA:
`.agent-notes/twopi-2470-rca.md` (which also documents that the id's
morning "pass" was an artifact of a stale oracle binary, not a port
regression).

**osage `1855` — obstacle-vertex fp-contract smear (osage, fixed).** Distinct from the twopi
`1855` radial-mirror entry above: under osage the node centers are bit-exact
to the oracle, and the 110 draw-op diffs are three obstacle-routed edges
placed on the mirror side of a node row (X bit-exact, Y mirrored). The
octagon obstacle vertices from
`circumscribed_polygon_corner_about_ellipse` (`neatosplines.c:301`) differ
from C by 3–4 ULP because clang's `-ffp-contract=on` fuses the `a·b±c`
chains in `ellipse_tangent_slope`/`line_intersection` into single-rounding
FMAs while V8 rounds each operation: C's fused rounding collapses a gutter
column of corner-x values to one bit-identical double (exactly collinear),
the port's splits it into two values 1 ULP apart. That flips the visibility
`clear()` tangency test — the gutter is no longer blocked — adding ~20
visibility edges, and Dijkstra resolves the up/down homotopy tie to the
mirror side. Controlled experiment: injecting C's exact obstacle
coordinates into the otherwise-untouched port yields **zero** diverging
edges, exonerating the legal-arrangement, visibility, Dijkstra, and spline
chain entirely; injecting C's libm `cos`/`sin` alone is a no-op. Accepted
2026-07-11; full RCA: `.agent-notes/osage-spline-family-rca.md`. Fixed by
`af7e291b`, which models the oracle's fused multiply-adds: the 2026-12-16
sweep has osage `1855` passing on xdot, json and plain, so its engines, json
and plain entries are retired. The same sweep retires the json entries for
fdp `2183`, `56` and `graphs-viewport`, which now conform.

**b29 family (twopi, fixed).** The four b29 variants shared one knife-edge:
the `EqmtTyp` edge label (`Node14732->Node14731`) sat on an exact placeLabels
side-selection tie whose outcome depended on 1-ULP twopi layout drift in the
surrounding objects. With the faithful fmadd contraction in
`polylineMidpoint` (states-family fix, 2026-07-11) the port's label anchor
became bit-identical to the oracle's, yet the tie still resolved oppositely on
two of the four variants (`graphs-b29`, `linux.i386-b29`) while the other
two (`share-b29`, `windows-b29`) conformed — and `2343`'s accepted A9
label diff cleared entirely. Bound: 1 draw-op, Δ12pt label y. On 2026-10-20
every Bezier evaluation in the port began going through one fused `bezier()`,
as clang contracts graphviz's `Bezier` (`e37e72f0`). That removed the
upstream drift: `graphs-b29` and `linux.i386-b29` now conform too, and their
acceptances are retired. Full RCA: `.agent-notes/twopi-states-rca.md`.

The same placeLabels knife-edge surfaced on the **osage** track (accepted
2026-07-11, full RCA: `.agent-notes/osage-small-tail-rca.md`):
`linux.i386-b29` and `share-b29` (2 draw-op diffs each — one edge label's
x-anchor lands at 878.28 vs 841.06, placed symmetrically about the
bit-identical spline midpoint 859.67, i.e. ±half the label width; the two
variants mirror each other) and `1652` (2 draw-op diffs — two edges each
flip one label anchor about an identical midpoint, one in x and one in y,
with bit-identical splines and arrowheads; the oracle renders completely,
so this is not the known native-timeout flake). In every case the edge
geometry was bit-exact and only the label side-selection tie resolved
oppositely on 1-ULP-drifted surroundings. The fused `bezier()` of 2026-10-20
(`e37e72f0`) removed that drift as well: all three now conform, as does the
unaccepted osage `2371`, and their acceptances are retired.

The osage track carries the `polypoly` triple (`graphs-polypoly`,
`share-polypoly`, `windows-polypoly`; accepted 2026-07-11, full RCA in
`.agent-notes/patchwork-tail-rca.md`): the sole diverging operation is the
bare transcendental `cos(π+θ)` at a distorted-quad orientation-180 vertex —
V8's `Math.cos` is correctly rounded while Apple libm's `cos` carries a
±1-ULP argument-dependent error (so only under libm is `|cos(π+θ)| ≠
|cos(θ)|`); the 1-ULP node-size delta feeds pack's `GRID`/`ceil`, tips a
perimeter tie, and the qsort places two components in each other's packing
cells — a rigid whole-node swap with no shape or routing error. No
deterministic rewrite can reproduce a non-correctly-rounded libm
transcendental, the textbook A9 shape.

The same mechanism was confirmed 2026-07-28 on the larger sibling
`tree-graphs-directed-polypoly` (`graphs/directed/polypoly.gv`, new to the
905-item universe; 112 draw-op diffs, osage only). The diverging operation
is the identical node-`9004` `cos(π+θ)` 1-ULP site — the C and port `bb.x`
values match the original RCA byte for byte — but on this 76-node input the
propagation runs through osage's `arrayRects` instead: `acmpf` sorts pack
cells by the raw `width+height` sum, and libm's 1-ULP-high width makes
`9004` sort strictly ahead of its rotated siblings `9000/9002/9006` while
V8's correctly-rounded value leaves an exact 4-way tie for the unstable
qsort to order differently — different row-major cells, a `9002`/`9006`
swap, and a column-width `fmax` cascade shifting 8 neighbours in x.
Feeding the port's own `arrayRects` the C node sizes versus the port node
sizes reproduces the sweep's 10 moved nodes with byte-matching x deltas,
closing the causal chain.

Two further engine-track instances were root-caused and accepted 2026-07-11
(full RCA: `.agent-notes/circo-edge-tail-rca.md`): twopi `241_0` (6 draw-op
diffs, attributed then to the same CDT cocircular incircle tie as the circo
entry above; **retired at graphviz 16.1** — it is conformant since
`f66ac638`, so the 14-pt-vs-8-pt corridor flip was the unmirrored FMA
contraction, not a tie) and circo
`windows-tree` (10 draw-op diffs on one fan edge — circo's placement trig
lands `node2.y` a single ULP above `node8.y` around the exactly-symmetric
value 18.0, and `closestSide`'s dyna head-port selection flips TOP/BOTTOM at
that exact tie; node positions and boxes are otherwise bit-identical to the
oracle; **retired 2026-10-18** — it is conformant since the port's DIST2
takes clang's fused form, which breaks that exact tie as C does).

**sfdp engine track — `241_0` (reclassified A9 → A1, 2026-10-23; retired
2026-12-24).** It has no difference above 0.01 pt since graphviz!5265
([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)): the drift below is still there and
moves the last digits only, because both sides now route every corridor of the
graph (native takes four end points through the new branch). The rest of this
paragraph is history.
<a id="a9-sfdp-fp-ties"></a> The sfdp xdot engine track (`parity-sfdp.json`,
native `dot -Ksfdp -Txdot`, ±0.5) listed `241_0` here as the CDT cocircular
incircle tie. `fix(T28)` re-diagnosed it with an instrumented native sfdp:

- `241_0` — 7 draw-op diffs on edge 1->2 (`ptCount 8 vs 20`). The layout
  drifts from the first repulsive-force term where macOS libm `pow(dist, 2)`
  returns 1 ULP below correct rounding (coarsest level, iteration 22; see the
  host-libm `pow` entry under the layout-fidelity gaps), and adaptive cooling
  amplifies it into knife-edge positions on which edge 1->2 routes
  differently. Injecting native `pow` values makes every trace line and the
  final xdot identical. The routing residual seen with injected positions was
  partly an injection artifact and partly V8's `Math.sin(9π/8)` in the
  obstacle 8-gon (1 ULP off on arm64), which the port now takes from the host
  libm (the fix that also made circo `241_0` conformant). What remained was A1 drift.

> **sfdp `42` reclassified A9 → A1 drift (graphviz 16.1 sync).** It was listed
> here as a CDT/libm incircle tie. The mission found otherwise
> ([`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)): the former corridor
> flip was a port-side FMA mis-port in the multispline corridor geometry,
> fixed by `f66ac638` (`fix(neato): mirror fma contraction in multispline
> routing geometry`); with native positions injected the port now reproduces
> native's xdot exactly. The remaining residual (node offsets 0.06-0.65 pt) is
> iterative drift seeded by one 1-ULP disagreement in Apple-libm
> `pow(dist, 2)` vs the port's ARM `pow` at the coarsest level, amplified by
> the finer levels — A1 (see [A1](#a1-floating-point-determinism-force-directed-engines)).

> **`2095` reclassified A9 → A1-drift (2026-07-22).** It was previously listed
> here as "the hypot sibling" (sub-0.7pt drift on the edges of an empty-named
> node `""->"4"`). That residual was a **harness artifact**: the attribution
> injector's `GVTS_POS` regex required ≥1 name char, so the `""`-named node never
> injected and dragged its two incident edges. With the injector fixed to match
> empty names (`(.+)`→`(.*)`, `src/layout/neato/splines.ts`), sfdp `2095`
> injects to **0 residual** — pure force-drift, covered by the computed A1-drift
> class, not a routing FP-tie. Its per-id accept was removed from
> `accepted-divergences-engines.json`. (Same finding as fdp `2095` below.)

**Fresh controlled experiment (2026-07-21).** A native-vs-V8 `hypot` probe
(`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`): compiling the
system C `hypot` and comparing to Node `Math.hypot` on representative
flat-edge deviation inputs shows a 1-ULP disagreement on 2 of 6 (Δ 7.1e-15 and
5.7e-14) — the split-threshold knife-edge that flips the subdivision count.
Irreducible: no portable hypot reproduces Apple libm (the `arm-pow.ts`
precedent for the same boundary). `sfdp.241_0`, once accepted under this class,
was A1 drift since T28 and is retired (see above). `sfdp.42` is **not** part of this
class: its registry entry is A1 (`comparisons/sfdp-42.md`), and the probe above
did not explain it.

The **fdp** xdot engine track (`parity-fdp.json`, native `dot -Kfdp -Txdot`,
±0.5) used to show the same graph, `241_0`, as this class: with the oracle's
exact pre-routing positions injected, 11 numeric `unfilled_bezier` diffs
remained on one edge (`0->1#0`, maxΔ 3.39pt), and they were attributed to the
cocircular incircle tie. That attribution was wrong. `fix(T9): start swapped
cdt faces at the new diagonal as gts does` (2026-10-22) found a port-side
mis-port: GTS `swap_if_in_circle` builds its two new faces as
`gts_face_new(en, e5, e2)` and `gts_face_new(en, e3, e4)` (`cdt.c:509-511`),
and `gts_triangle_vertices` reads a face from its edge order, so native lists
them as (v3, v4, v2) and (v4, v3, v1); the port stored both rotated by one, and
the multispline router's `triCenter` summed the vertices in that order. With
the order fixed, fdp `241_0` matches native on every track (xdot pass, json
conformant, plain and stderr equal), and its `accepted-divergences-engines.json`
and `accepted-divergences-json.json` entries are retired. fdp's `2095`, by contrast, is **A1-drift, not A9**: injecting the
single empty-named node (after the attribution injector was fixed to match
`""`-named nodes) collapses its residual to zero — the earlier "A9 tail" was the
un-injected empty node dragging its incident edges. The sfdp `2095` accept was
the same blindspot — a fresh sfdp attribution regen (2026-07-22) with the fixed
injector confirmed it also injects to 0, and its accept was removed (see the
`2095 reclassified` note above).

**sfdp `2168_3` — Apple-libm `sin` 1 ULP in `poly_init` (resolved 2026-12-24).** Since graphviz!5265 ([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)) both sides route the edge and print nothing, and the xdot is byte-equal; the `sin` difference is still there and changes no output. The rest of this paragraph is history. **Affected:** sfdp `2168_3` (stderr only: the port prints one extra `Pshortestpath` warning; the xdot engine-track walk passes, because both sides fall back to straight lines). **What differs:** `shapes.c:2329` computes `temp = GAP / sin(gamma)` (port `src/common/poly-sizing.ts:379`); for gamma = 1.0092081171617377 macOS libm returns 0.8464104077694533, V8 the correctly rounded 0.8464104077694532 (1 ULP). The difference reaches the multispline router (`neatosplines.c:428,444` → `multispline.c:598`) as router point 10/18, y 28.391789367446776 vs …78; the cocircular trapezoid (points 9, 10, 15, 16) then triangulates with a different Delaunay diagonal, so edge 1's corridor polygon differs and `Pshortestpath` fails on the port's polygon. **Why accepted:** a controlled experiment injecting only that `sin` value makes stderr, triangles, polygons and xdot native-identical (`atan2` alone does not); sfdp positions are bit-equal, and the incircle predicate, pathplan, `makeObstacle` hypot and outline-ring arithmetic order were ruled out. Matching it needs a bit-exact model of Apple's `sin`, whose source is not public, so no portable code can reproduce it (same boundary as the `arm-pow.ts` precedent). **Evidence:** [`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md), 2026-10-20 T13 row.

---

### A10. V8 `Map` size limit in polyomino packing (`2784`, five pack-based engines)

**Status at graphviz 16.1.3: live, 30 entries.** 16.1.3 saturates the page size
([#358](https://github.com/knowvah/dot-engine/issues/358),
`lib/common/emit.c:init_job_pagination`), which for a while made `2783` and
`2784` structural matches on the `dot` survey, took them out of every walk and
retired `2784`'s registry entries in `1ac8efd5`. The port now saturates as
16.1.3 does: both ids are conformant on the `dot` survey (2026-12-15) and are
back in the walks. The limit itself is unchanged. The port still throws
`Map maximum size exceeded` on both ids, on all five engines, in xdot, `json`
and imagemap (30 of 30 runs, 2026-12-14). The carried 16.1.3 oracle completes:
on `2783` with `circo` it prints step 2147483647 and 2,011,656,764 cells, the
same numbers the port reaches, at 68.4 GB resident (2026-12-15). Each of the
30 rows has an entry:

- `2784`: the 11 that `1ac8efd5` removed are back (5 in
  `accepted-divergences-engines.json`, 5 in `accepted-divergences-map.json`, and
  `circo` in `accepted-divergences-json.json`), and `json` on `twopi`, `neato`,
  `fdp` and `sfdp` has one for the first time;
- `2783`: 15, 5 in each of the three registries, all new.

`1ac8efd5` was not reverted as a whole. It also removed three `json` entries of
`fdp` (`1652`, `2108`, `2475_2`) that have nothing to do with A10 (#362), and
those stay out.

The rest of this section describes graphviz 16.1.2.

**Affected:** `2784` and `2783` on `circo`, `twopi`, `neato`, `fdp` and `sfdp`.
The port throws on the xdot, `json` and imagemap walks of all five engines. On
the `plain` walks the native oracle itself does not finish within the walk's
300 s budget, so those rows are oracle errors (`2783` on `sfdp` `plain-ext` is
the exception: native finishes and the port throws). Native takes 180 to 410 s
on these inputs, so a `json` or imagemap row can also read as an oracle error
when the machine is loaded. On `dot`, `osage` and `patchwork` both pass.

`2783` has the same shape as `2784` and entered the walks at graphviz 16.1.2. At
16.1.2 its 15 port-error rows had no registry entry, so the dashboards showed them
as unaccepted port errors, and so they did `2784`'s `json` rows on `twopi`,
`neato`, `fdp` and `sfdp`. From `1ac8efd5` until the 16.1.3 entries above,
none of the 30 rows had one.

**What happens.** `lib/pack/pack.c` records the cells a component occupies in
a `PointSet`. For `2784` (a single node 3e16 pt tall, `splines="ortho"`) the
faithful integer `step`/placement arithmetic needs 2,011,656,764 cells; native
16.1.0 completes in 482 s using 67.3 GB resident (101 GB peak). The port's
`PointSet` is a JavaScript `Map`, which V8 caps at 2^24 entries, so it throws
`Map maximum size exceeded`.

**Why accepted.** A runtime limit below the code, not a logic gap; the cause is
the faithful arithmetic of `97fcccd8` (before it the port computed a small,
wrong layout and never reached the limit). The accepted outcome is a thrown
error rather than a `diverged` verdict, so the entries in
`accepted-divergences-engines.json`, `accepted-divergences-json.json` and
`accepted-divergences-map.json` declare `verdict: "port-error"` with
`errIncludes: "Map maximum size exceeded"`: they accept a port error only when
it carries that message. A different failure on `2784` would surface as an
unaccepted fault, and `registry-staleness.test.ts` would flag the entry as
stale. Evidence:
[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md).

**Excluded from the walks since 2026-12-25.** Both ids are in
`test/corpus/engine-exclusions.json` for these five engines: native needs minutes
and about 65 GB each time to confirm this limit. A registry entry goes when its
walk is next regenerated without the row. A different failure on these ids would
no longer show up in the walks.

### A11. GTS Delaunay face order on degenerate input — CLOSED {#a11-gts-delaunay-face-order-on-degenerate-input}

Closed by [U13](#u13): the oracle triangulates without GTS, and gives its faces in one fixed order that the port follows ([#433](https://github.com/knowvah/dot-engine/issues/433)). GTS numbered faces in the order of a table keyed by pointer, so native's own order changed between runs: 60 runs on one degenerate input gave 22 outputs. `test/triangulation/oracle.test.ts` compares the faces with C's, in order.

### A12. No `<stdin>: ` prefix on lexer errors {#a12-no-stdin-prefix-on-lexer-errors}

**Affected:** DOT syntax errors reported by the lexer (`aagerror`) on stderr.

**What differs.** The native `dot` CLI reading standard input prints `<stdin>: syntax error in line N …`; the port prints the same message without the `<stdin>: ` prefix.

**Why accepted.** `aagerror` (`lib/cgraph/scan.l:157`) adds `InputFile: ` only when `InputFile` is set. The CLI sets it to `<stdin>` when reading standard input; the library entry `agmemread`, which the port mirrors, leaves it unset and prints no prefix. The port has no CLI, so there is no `InputFile` to report. The stderr probe normalizes the prefix when comparing.

### A13. Freed fill colour in the `_background` replay (svg) — CLOSED {#a13-freed-fill-in-the-background-replay}

graphviz 16.1.3 frees the stop colours of a gradient `bgcolor` after `emit_xdot` has replayed the graph's drawing operations, not before (upstream issue [2884](https://gitlab.com/graphviz/graphviz/-/issues/2884)). An operation with no fill colour of its own now prints the gradient's first stop in native output too, as the port always did. `src/gvc/emit-xdot.test.ts` and `draw-replay-a13` compare the two exactly.

### A14. One auxiliary edge per pair of sibling clusters (`2475_1`, dot) {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**Affected:** `2475_1` on `dot`, a graph of 5,711 sibling clusters. Under V8's default heap (4,192 MB on the reference host) the port's render ends in `JavaScript heap out of memory`, so the dot survey gives this one id a larger heap (`PORT_HEAP_MB` in `test/corpus/survey.ts`).

**What happens.** `separate_subclust` (`lib/dotgen/position.c:454`) adds one auxiliary edge to the x-coordinate constraint graph for every pair of sibling clusters whose `rank` ranges overlap, and all of them stay allocated until `remove_aux_edges`. In `2475_1` every pair overlaps: 16,304,905 edges. Native 16.1.0 spends about 423 B on each and peaks at 8.41 GB resident. The port builds the same edges in the same order (`separateSubclust`, `src/layout/dot/position-cluster.ts`).

**Why accepted.** The growth is the C algorithm's own, quadratic in the number of sibling clusters, and native's peak alone is twice V8's default heap. The port's own share is gone: an auxiliary edge used to cost 995 B, because each one also carried two `Port` objects and an empty attribute `Map`; it now costs 458 B. In the table, `cN` is the first N clusters of `2475_1`, and each cell gives peak resident memory and wall time.

| Input | Cluster pairs | Native 16.1.0 | Port before the fix | Port |
|---|---:|---|---|---|
| c400 | 79,800 | 89 MB, 0.8 s | 539 MB, 6.0 s | 374 MB, 5.4 s |
| c800 | 319,600 | 257 MB, 4.8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1,279,200 | 844 MB, 35 s | 2,424 MB, 131 s | 1,621 MB, 131 s |
| `2475_1` | 16,304,905 | 8.41 GB, 1,412 s | `JavaScript heap out of memory` | 10.15 GB, 4,197 s, `conformant` |

Evidence: [issue #145](https://github.com/knowvah/dot-engine/issues/145).

### A15. Colour strings escaped in svg `fill=` and `stroke=` {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**Affected:** svg output for a colour list whose first item is a known colour name and whose later items contain `"`, `&`, `<` or `>`, on a point node's fill or an arrowhead's fill, for example `fillcolor="red:\" onclick=\"x"`.

**What differs.** For svg, a known colour name keeps the whole list string, and native writes it raw into the attribute (`svg_print_paint`, `plugin/core/gvrender_core_svg.c:126`), so the `"` ends the attribute and `onclick="x"` becomes an attribute of its own: `<ellipse fill="red:" onclick="x" …>`. The port XML-escapes the string: `<ellipse fill="red:&quot; onclick=&quot;x" …>`. The text fill (`svg_textspan`) is escaped the same way. A colour string without those four characters is written byte-for-byte as native writes it.

**Why accepted.** This is a security fix, made by maintainer ruling (#319, 2026-12-11) in place of the ADR-0003 rule that only a carried upstream fix may change port behaviour: native's output lets untrusted DOT add attributes, such as event handlers, to the SVG. Upstream issue: https://gitlab.com/knowvah/graphviz/-/work_items/20. `src/render/svg-color-sink.test.ts` pins the escaped output for the probe `plans/issue-319-render-audit/harness/probes/review/color-sink.gv`.

### A16. A partial character at the end of an xdot string is dropped {#a16-partial-character-in-an-xdot-string}

**Affected:** xdot text written by hand or by another tool, when a string's byte count ends inside a multi-byte character. Such text comes from three places: `_background`, a stored draw attribute that `-Tjson` reads back (for example `_tldraw_`), and one that `getDrawOps` reads because the renderer did not replace it (for example `_draw_` on an invisible node). Graphviz never writes such a count. No corpus input is known to hold one.

**What differs.** The string ends at its last whole character. Native (`lib/xdot/xdot.c:parseString`) also keeps the first bytes of the next one, which are not valid UTF-8: `T 1 2 0 5 1 -ÿ` has the text `""` in the port and the single byte `C3` natively. A message that names the string changes with it: for `S 5 -bold中` native warns that the style `bold` + `E4` is unsupported, and the port reads the supported style `bold` and prints nothing. The number of ops and the parse error flag are the same: both stop at the count and drop the ops after it, without a warning.

**Why accepted.** Maintainer ruling on [#330](https://github.com/knowvah/dot-engine/issues/330): the op stream follows C, and the partial character is dropped. `src/xdot/parse-string-bytes.test.ts` pins it against libxdot's output.

### A17. Topological fisheye: finite positions where C divides by zero {#a17-topological-fisheye}

**Affected:** `@knowvah/dot-engine/topfish` only, for a graph of one node, one whose nodes all lie at one place or on one line, or one with so many nodes at one place that a whole neighbourhood (up to 41 items) has no extent.

**What differs.** Smyrna's `rescale_layout_polar` (`lib/topfish/rescale_layout.c`) divides by the height of the layout and by the average edge length around each item, and gives NaN or infinity when one is 0. The port always gives finite positions inside the area. It also shows the focus as an item of its own when more than `fineNodes` nodes lie on it, where C can merge it. Four things have no effect on which pictures are right, but make the port's differ from a given run of Smyrna: the order of neighbours (C's follows memory addresses), the choice between two diagonals of points on a circle, the random numbers (fixed here), and the area, which is not cut to whole numbers.

**Why accepted.** A viewer cannot draw a node at NaN. [ADR-0009](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0009-topological-fisheye.md) lists every difference with its reason. `test/topfish/oracle.test.ts` compares every step with C's and pins for which graphs C gives no finite position; `src/topfish/topfish.test.ts` checks the port's on the same graphs.

### A18. Overlap removal: the Delaunay edges of points on one circle — CLOSED {#a18-delaunay-edges}

Closed by [U13](#u13): the oracle now follows the same rules as the port ([ADR-0010](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0010-exact-delaunay-triangulation.md)), and all 14 accepted xdot rows pass. The `json`, imagemap and `plain` tables still date from before U13, so their A18 entries stay until those walks are regenerated. From 2026-12-23 ([#430](https://github.com/knowvah/dot-engine/issues/430)) until then, the port took the diagonal from the lowest-numbered of four points on a circle, where native took the one that GTS happened to reach, and the port kept edges of the convex hull that GTS left out. The [comparison page](https://github.com/knowvah/dot-engine/blob/main/comparisons/delaunay-a18.md) keeps the record.

---

## Upstream fixes carried (U-series) {#u-series}

The conformance oracle is graphviz 16.1.3 plus the patches in
`test/corpus/oracle-patches/`
([ADR-0003](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0003-upstream-fix-forward.md),
[ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
U1's fix merged upstream after the 16.1.3 tag, as `e0c59b69a` (graphviz 17.0.0).
The carried patch is now that merged commit, cherry-picked onto the 16.1.3
tag.
A row joins the U-series only once its upstream merge request is filed
(ADR-0003, D2); the patch is carried from then on, and the port follows the C
fix. A fix that exists only as a fork branch or fork issue stays where it is
(for example under A15 or part 10). A U-series entry is not an accepted delta:
the port and the carried oracle agree, and the patch is dropped when the fix
reaches a release we pin.

U2 to U4 were carried on 2026-12-12, ahead of the port
([#374](https://github.com/knowvah/dot-engine/issues/374)). The port follows U2
since [#376](https://github.com/knowvah/dot-engine/issues/376), U3 since
[#377](https://github.com/knowvah/dot-engine/issues/377) and U4 since
[#378](https://github.com/knowvah/dot-engine/issues/378).

| U# | Fix | Upstream (MR/issue) | Patch | Status | Drop when |
|---|---|---|---|---|---|
| U1 {#u1} | `canon` in `-Tplain` and `-Tplain-ext` no longer reads freed memory when it prints a label that needs no quoting ([#266](https://github.com/knowvah/dot-engine/issues/266)) | [graphviz!5152](https://gitlab.com/graphviz/graphviz/-/merge_requests/5152) / [graphviz#2876](https://gitlab.com/graphviz/graphviz/-/issues/2876) | `0001-cgraph-agstrcanon-fix-always-return-the-caller-s-buf.patch` (upstream `e0c59b69a`) | merged upstream (17.0.0), carried onto 16.1.3 | at the pin move to a release that contains `e0c59b69a` |
| U2 {#u2} | A node in both a cluster and a rank set leaves the cluster whichever of the two comes first in the input, so clusters and rank sets are no longer joined: `rank.c:collapse_sets` runs the rank sets before the clusters. Changes 1308, 1308_1, 1514, 1581, 2521, 2759, 2759_1, 2760, 2761, 2761_1, 2762, 2762_1 and 2825 | [graphviz!5195](https://gitlab.com/graphviz/graphviz/-/merge_requests/5195) / [graphviz#2760](https://gitlab.com/graphviz/graphviz/-/issues/2760) | `0002-dotgen-rank-fix-collapse-rank-sets-before-clusters.patch` (upstream `7bc51aef8`) | merged upstream, carried onto 16.1.3; the port follows it since [#376](https://github.com/knowvah/dot-engine/issues/376) | at the pin move to a release that contains the merged fix |
| U3 {#u3} | A set that is constrained to both the first and the last rank stays on the first, with a warning, instead of making a cycle (`trouble in init_rank`): `rank.c:minmax_edges`. A set is on the first rank as `min` or `source`, and on the last as `max` or `sink`. Changes 1328 and 2745 | [graphviz!5211](https://gitlab.com/graphviz/graphviz/-/merge_requests/5211) / [graphviz#2745](https://gitlab.com/graphviz/graphviz/-/issues/2745) | `0003-dotgen-minmax_edges-fix-do-not-put-one-set-on-both-t.patch` (upstream `4807dd738`) | merged upstream, carried onto 16.1.3; the port follows it since [#377](https://github.com/knowvah/dot-engine/issues/377) | at the pin move to a release that contains the merged fix |
| U4 {#u4} | `concentrate=true`: heads of merged edges are clipped to their own node, repeated edges to and from clusters are drawn once, and edges to different ports of a node are no longer dropped. Changes 2764, 2764_1, 2765, 2765_1 and graphs-b15 | [graphviz!5212](https://gitlab.com/graphviz/graphviz/-/merge_requests/5212) / [graphviz#732](https://gitlab.com/graphviz/graphviz/-/issues/732), [graphviz#695](https://gitlab.com/graphviz/graphviz/-/issues/695), [graphviz#449](https://gitlab.com/graphviz/graphviz/-/issues/449) | `0004-common-clip_and_install-fix-detect-reversed-edges-by.patch`, `0005-dotgen-fix-concentrate-repeated-edges-to-and-from-cl.patch`, `0006-dotgen-mergevirtual-fix-compare-ports-when-reusing-a.patch` (upstream `864ff4d98`, `9d92fadfd`, `8ef1a9aee`) | merged upstream, carried onto 16.1.3; the port follows it since [#378](https://github.com/knowvah/dot-engine/issues/378) | at the pin move to a release that contains the merged fix |
| U5 {#u5} | neato no longer frees a polygon twice, or leaks, when routing a single edge fails: `multispline.c:genroute`, `neatosplines.c:makeSpline` | [graphviz!5184](https://gitlab.com/graphviz/graphviz/-/merge_requests/5184) / [graphviz#2883](https://gitlab.com/graphviz/graphviz/-/issues/2883) | `0007`, `0008`, `0009` (upstream `6ff8b0fc9` without its plugin revision bump, `842a7cf1f`, `54fcdfaab`) | merged upstream, carried onto 16.1.3; memory only, nothing to port | at the pin move to a release that contains the merged fix |
| U6 {#u6} | `mode=hier` with more dimensions than nodes no longer writes past the direction vectors: `stress.c:sparse_stress_subspace_majorization_kD` | [graphviz!5193](https://gitlab.com/graphviz/graphviz/-/merge_requests/5193) / [graphviz#2888](https://gitlab.com/graphviz/graphviz/-/issues/2888) | `0010` (upstream `7ca2a9cbe`) | merged upstream, carried onto 16.1.3; the port follows it | at the pin move to a release that contains the merged fix |
| U7 {#u7} | `mode=KK` with `model=circuit` or `model=mds` indexes its matrices by node id, not by sequence number. `model=circuit` now gives a circuit layout on a connected graph; before, it always warned and used shortest paths: `circuit.c:circuit_model`, `neatoinit.c:mds_model` | [graphviz!5194](https://gitlab.com/graphviz/graphviz/-/merge_requests/5194) / [graphviz#2889](https://gitlab.com/graphviz/graphviz/-/issues/2889) | `0012` (upstream `4e1ec91f8`) | merged upstream, carried onto 16.1.3; the port follows it | at the pin move to a release that contains the merged fix |
| U8 {#u8} | fdp clears the derived-node pointers when it frees the derived graph, and frees it when a cluster layout fails: `fdpgen/layout.c` | [graphviz!5198](https://gitlab.com/graphviz/graphviz/-/merge_requests/5198), [graphviz!5200](https://gitlab.com/graphviz/graphviz/-/merge_requests/5200) / [graphviz#2891](https://gitlab.com/graphviz/graphviz/-/issues/2891) | `0011`, `0013`, `0014`, `0015` (upstream `e1cdadf8f`, `5d3e7ce8d`, `a8503da7c`, `92b342996`) | merged upstream, carried onto 16.1.3; the port clears them too, with no change in output | at the pin move to a release that contains the merged fix |
| U9 {#u9} | `gvpack` keeps its cluster clones out of the input records, and stops only on errors, not warnings | [graphviz!5202](https://gitlab.com/graphviz/graphviz/-/merge_requests/5202), [graphviz!5203](https://gitlab.com/graphviz/graphviz/-/merge_requests/5203), [graphviz!5221](https://gitlab.com/graphviz/graphviz/-/merge_requests/5221) / [graphviz#2239](https://gitlab.com/graphviz/graphviz/-/issues/2239), [graphviz#2892](https://gitlab.com/graphviz/graphviz/-/issues/2892) | `0016`, `0017`, `0018` (upstream `9f697e4cc`, `b257aea96`, `ff376b9dd`) | merged upstream, carried onto 16.1.3; `gvpack` is not ported | at the pin move to a release that contains the merged fix |
| U10 {#u10} | `TB_balance` sums edge weights in 64 bits: `common/ns.c` | [graphviz!5230](https://gitlab.com/graphviz/graphviz/-/merge_requests/5230) / [graphviz#2899](https://gitlab.com/graphviz/graphviz/-/issues/2899) | `0019` (upstream `fc6e494c4`) | merged upstream, carried onto 16.1.3; nothing to port: the port adds weights as doubles, which do not wrap | at the pin move to a release that contains the merged fix |
| U11 {#u11} | Prism overlap removal takes two nodes to overlap only when they do. Since Graphviz 12.0.0 any two nodes at a similar height counted, however far apart, so prism kept them apart and could not shrink a layout that had room. A NaN position no longer crashes the sweep: `overlap.c:get_overlap_graph`, `comp_scan_points` | [graphviz!5263](https://gitlab.com/graphviz/graphviz/-/merge_requests/5263) / [graphviz#2919](https://gitlab.com/graphviz/graphviz/-/issues/2919), [graphviz#2556](https://gitlab.com/graphviz/graphviz/-/issues/2556) | `0025`, `0026` | filed | a release that contains it is pinned |
| U12 {#u12} | An edge end point that a rounding error puts just outside of the routing polygon (less than 1e-6) no longer fails `Pshortestpath`: the nearest triangle takes it. Before, dot lost the edge, and the other engines drew it, and any parallel edges, on one fallback path: `shortest.c:Pshortestpath`, `findtri`; `triang.c:ccw` becomes `area2`. Changes graphs-structs, tree-doc-dotguide-structs, tree-doc-infosrc-record and tree-graphs-directed-structs on dot, and some of 2168_1 to 2168_4, 241_0, 241_1, 42 and tree-graphs-undirected-ngk10_4 on circo, twopi, neato, fdp and sfdp | [graphviz!5265](https://gitlab.com/graphviz/graphviz/-/merge_requests/5265) | `0027`, `0028` | filed; the port follows it since [#450](https://github.com/knowvah/dot-engine/issues/450) | a release that contains it is pinned |
| U13 {#u13} | The Delaunay triangulation no longer uses GTS. It is exact, takes the diagonal from the lowest-numbered of points on one circle, and gives the same result on every run. It serves prism overlap removal, sfdp's `smoothing`, and edge routing around obstacles, where other triangles can give another route: `delaunay.c:delaunay_tri`, `get_triangles`, `UG_graph`, `mkSurface`; new `triangulation.c`, `delaunator.c`, `constrained.c`, `predicates.c`. Ends A11 and A18 | [graphviz!5266](https://gitlab.com/graphviz/graphviz/-/merge_requests/5266), [graphviz!5267](https://gitlab.com/graphviz/graphviz/-/merge_requests/5267), [graphviz!5268](https://gitlab.com/graphviz/graphviz/-/merge_requests/5268), [graphviz!5269](https://gitlab.com/graphviz/graphviz/-/merge_requests/5269) / [graphviz#2920](https://gitlab.com/graphviz/graphviz/-/issues/2920) | `0029` to `0036` | filed (the last three as drafts); the port follows it since [#433](https://github.com/knowvah/dot-engine/issues/433) | a release that contains it is pinned |

**U1 history.** Until patch 0001 the freed label was an accepted oracle bug
(class A4, "canon() use-after-free"). `canon` (`lib/common/output.c`) released
the `agstrdup`ed reference before it returned the string, so native printed an
empty or garbage label for text such as `\N` followed by other text. The port
printed the correct text. The carried oracle prints that text too. Of the 64
accepted `plain` entries that rested on it, 57 are retired: every id on every
engine except `graphs-b56`. The 7 `graphs-b56` entries stayed, with a new reason:
native writes that label's raw Latin-1 byte under `charset=latin1`, and the port
printed UTF-8. #207 retired those 7 as well: with byte input the port writes the
same raw byte ([A5](#a5-invalid-input-bytes-encoding-representation)).
Upstream fixed the defect at its source: the merged `e0c59b69a` makes
`agstrcanon` (`lib/cgraph/write.c`) always return the caller's buffer, and at
16.1.3 that commit replaced the original `output.c` patch.

## Pending 16.1.1 ports {#pending-16-1-1-ports}

The oracle moved from graphviz 16.1.0 to 16.1.1
([ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)).
Each upstream change below moves some ids away from the port, which still follows
16.1.0 there, until the change is ported. The counts come from the re-baseline's
classification (`plans/graphviz-16-1-1-rebaseline/classification/`), which traced
every verdict change between the two oracles to a cause. These are not accepted
deltas: each is open work on its issue.

| issue | upstream change | ids that moved at 16.1.1 | engines |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | `flat_reorder` skips a rank whose incoming flat edges are constrained | 34 survey ids conformant → diverged (23) or structural-match (11), among them `2368` and `2592`; `2854_1` and `2855` no longer hang natively and are now conformant. Goldens: `dot-newrank-cluster-ranksame`, `dot-pack-flat-label` and 10 `pt-issue-*` fixtures (`test/golden/known-failing.json`) | `dot`; the 34 ids also leave every engine walk, which takes the survey's conformant ids |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | ortho segment permutation from libc `rand()` | 6: circo `1658` (now an oracle error), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | `write_body` writes edges after a body's nodes, in creation order | 2: `1514`, `1581` | `-Tdot`, `-Txdot` output |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | fail the layout when an aux edge is too long | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | `flat_edges` counts labelled non-adjacent `other` edges for the abomination rank | 1: `2723` (native crashed at 16.1.0; it now exits 1 with an SVG, which the port does not produce yet) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | reject a path whose boxes are all degenerate | 1: `2778` (same pattern as `2723`) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | the undocumented `compact` attribute is removed | no corpus id; goldens `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | the rest of 16.1.1's behavioural changes | none in the corpus or the goldens | — |

Inputs that reach each change are tracked in
[#148](https://github.com/knowvah/dot-engine/issues/148).

**Status at graphviz 16.1.2:** every issue in this table is closed and its
change is ported. The table is kept as history. The 34 ids of #158, the 4 of
#160, `2783` (#164) and 14 inputs that 16.1.1 added are conformant on `dot`
again and back in every walk.

## 16.1.2 ports {#pending-16-1-2-ports}

The oracle moved from graphviz 16.1.1 to 16.1.2
([ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)).
The re-baseline's classification
(`plans/graphviz-16-1-2-rebaseline/classification/`) traced every result that
changed to a cause. Only two upstream changes move a corpus result: the render
skip, described in the next section, and the `mapc` change. Neither is an
accepted delta. The `mapc` change is ported
([#303](https://github.com/knowvah/dot-engine/issues/303)): `mapc` now looks an
edge endpoint's name up in the cluster map and keeps the cluster when
`is_a_cluster` holds, so an endpoint naming a `cluster=true` or case-variant
cluster becomes a cluster edge, as in native. Its one corpus id, fdp `2717`
(native crashed at 16.1.1 and renders at 16.1.2), had an extra node
`domestic_cats`; it now equals native's majority layout on svg, xdot, `-Tdot`,
`plain` and `json`, and the imagemap was already conformant. Native's `2717` is
nondeterministic: over 20 draws per format it gives one of two layouts, the
majority in 13 (`plain`) to 18 (`json`) of them
(`plans/issue-303-mapc-is-a-cluster/harness/survey.md`). The render skip is
not ported ([#299](https://github.com/knowvah/dot-engine/issues/299)): the port
keeps libgvc's behaviour and renders after a layout error. Its 26 `dot`
survey ids and 5 engine ids are oracle errors, and its 3 goldens keep their
16.1.1 reference; see [16.1.2 render skip](#render-skip-16-1-2).

Graphviz 16.1.2 adds seven inputs. [#298](https://github.com/knowvah/dot-engine/issues/298)
admitted six of them to the corpus: `2745`, `2762`, `2762_1`, `2764`, `2764_1`
and `2870_3`. `2762`, `2762_1`, `2764` and `2764_1` are conformant on svg, xdot,
`-Tdot`, `plain`, `json` and the imagemap; `2745` was a render skip until the
carried oracle took graphviz!5211 ([U3](#u3)). `2764` and
`2764_1` are upstream's inputs for `conc_slope`'s fallback when a node has no
in or out edges, which [#301](https://github.com/knowvah/dot-engine/issues/301)
ported: on those two inputs the port then constrained the end slope of one edge
as 16.1.2 does, and the drawing was the same, because the piece of the route
that slope shapes lies inside the head node. No output moved then on the corpus's
21 `concentrate=true` inputs (126 id and format rows on `dot`), theirs
included. Since graphviz!5212 ([U4](#u4)) the repeated edge that reached the
fallback is not routed, so neither input reaches it any more.
`2870_3` threw in the port until [#300](https://github.com/knowvah/dot-engine/issues/300)
ported the change that fixed it natively (`flat_edges` skips self loops in the
`other` scan, so a labeled rank-0 loop no longer adds an empty rank); it is
now conformant on the same six formats. The seventh, `2760`, was
quarantined as `oracle-crash`: native 16.1.2 dies on a segmentation fault on
it, and upstream marks its test as an expected failure. The carried 16.1.3
oracle renders it ([U2](#u2)), and the port equals it on the same six formats
since [#376](https://github.com/knowvah/dot-engine/issues/376), so
[#357](https://github.com/knowvah/dot-engine/issues/357) admitted it.
Pristine 16.1.3 still dies on a segmentation fault on it.

[#298](https://github.com/knowvah/dot-engine/issues/298) also admitted six
inputs that were quarantined as `oracle-crash` but do not crash the oracle:
`2746`, `2761`, `2761_1`, and three files outside
`tests/`, `tree-doc-infosrc-record`, `tree-doc-dotguide-structs` and
`tree-graphs-directed-structs`. Native 16.1.2 exits 1 on each with a layout
error, so all six were render skips; `2761` and `2761_1` render since the oracle
carries [U2](#u2), and the three `tree-*` ids since it carries [U12](#u12).

**Status at graphviz 16.1.3:** [#298](https://github.com/knowvah/dot-engine/issues/298), [#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303)
and [#314](https://github.com/knowvah/dot-engine/issues/314) are closed and ported, and [#299](https://github.com/knowvah/dot-engine/issues/299) is closed as not
ported (the render skip, next section).

## 16.1.3 ports {#pending-16-1-3-ports}

The oracle moved from graphviz 16.1.2 to 16.1.3
([ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
The re-baseline's classification
(`plans/graphviz-16-1-3-rebaseline/classification/`) traced every result that
changed to a cause: a 16.1.3 change, a port commit on main, a stale registry,
or native variance. Two upstream changes move a corpus result. Neither is an
accepted delta; each is open work on its issue, tracked from
[#363](https://github.com/knowvah/dot-engine/issues/363), unless its row says
that it is ported.

| issue | upstream change | ids that moved at 16.1.3 | engines |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` and `init_job_pagination` saturate (`f9c0849b3`, `9602a6669`) | 2: `2783` and `2784`, conformant → structural-match on the `dot` survey. Both left every walk (56 rows). Ported: both equal native on `dot` again, and the tables change at the next survey | `dot`; every engine walk loses them |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | fdp's `deriveGraph` and `genPorts` order nodes by `ND_id` (`eb0eda57c`, upstream 2879) | 10 rows on 7 ids, all oracle-nondeterministic at 16.1.2 and deterministic now. `1652`, `2108`, `2371` and `2475_2` pass; `2475_1` diverges by solver drift; on `json`, `share-b124` is conformant and `tree-doc-infosrc-plugins` accepted. The port already orders by creation, as 16.1.3 does | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359), [#360](https://github.com/knowvah/dot-engine/issues/360), [#361](https://github.com/knowvah/dot-engine/issues/361), [#365](https://github.com/knowvah/dot-engine/issues/365) | `basic_merge` weight saturation (#359: ported, with the rest of `basic_merge` and `merge_oneway`. A graph whose merged weights passed INT_MAX threw and now draws. The other weight sums wrap as native's do since [#403](https://github.com/knowvah/dot-engine/issues/403): `merge_chain`, the `group` factor and newrank's `merge`. A sum that wraps to a negative weight throws the 32-bit limit error, where native crashes or exits 1; see [#397](https://github.com/knowvah/dot-engine/issues/397)); `_background` text ops; `parseString` escaped backslashes (#361: the parse is ported, with [#330](https://github.com/knowvah/dot-engine/issues/330); the text ops it feeds in `_background` are not drawn until #360); `pack` reads `sortv` as unsigned (#365: ported. A negative `sortv` now wraps and sorts its component last, as native does; the port used to read it as 0 and sort it first. The read follows macOS libc, which reads at most 512 characters of the number and glibc does not, so an oracle built on Linux reads a longer `sortv` differently. dot's components get a `sortv` only from a user `_cc_<n>` subgraph, which the port does not reuse yet, [#349](https://github.com/knowvah/dot-engine/issues/349)) | none in the corpus walks or the goldens | `dot`; xdot; xdot; `pack` |

### 16.1.3 inputs {#inputs-16-1-3}

Graphviz 16.1.3 adds seven inputs: `2750`, `2753`, `2754`, `2879`, `2880`,
`xdot_span` and `xdot_slash_span`. They were quarantined as `pending-input`
until [#357](https://github.com/knowvah/dot-engine/issues/357) admitted them,
with `2760` (previous section).

- **Conformant on `dot`:** six of them and `2760` equal native carried 16.1.3
  on svg, xdot, `-Tdot`, `plain`, `json` and the imagemap.
  - `2753` and `2754` are one input twice: `flat_edges` with `nslimit1=0`.
  - `2880` uses `splines=ortho`.
  - `xdot_span` and `xdot_slash_span` draw no `T` op on either side.
    Upstream's second step for `xdot_slash_span` (`neato -n1`) waits on
    [#399](https://github.com/knowvah/dot-engine/issues/399).
- **`2750` on `dot`:** native exits 1 with no output. The exit comes from the
  library, not from the `dot` command's render skip (next section):
  `lib/common/ns.c:x_cutval` reports `Error: overflow when computing edge
  weight sum` and exits. The port prints the same line and throws a
  `RenderError` (`src/layout/dot/ns-range.ts:cutvalOverflow`). So its survey
  row reads `oracle-error`.
- **Other engines:** on the seven other engines, all eight ids equal native
  on the same six formats, except these:

| ids | engine | difference | cause | issue |
|---|---|---|---|---|
| `2753`, `2754` | `sfdp` | the triangle is drawn in another orientation | [A1](#a1-floating-point-determinism-force-directed-engines): `pow(dist, 2)` in `spring_electrical_embedding` rounds a near-tie differently in macOS libm and the port's `pow`; `pcp_rotate` turns the drift into a rotation | [#257](https://github.com/knowvah/dot-engine/issues/257) |
| `2750` | `sfdp` | positions drift by at most 0.037 pt | A1, the same `pow` near-tie | [#257](https://github.com/knowvah/dot-engine/issues/257) |

The eight ids have no survey or walk rows yet. They enter the survey and the
walks at the maintainer's next full run. The classification is
`plans/issue-357-corpus-1613-inputs/classification.md`.

## 16.1.2 render skip (not ported, #299) {#render-skip-16-1-2}

Graphviz 16.1.3 keeps the skip; the counts in this section are at 16.1.3.

Since graphviz 16.1.2 the `dot` command does not render when layout reported an
error (upstream commit `19b33b581`, `cmd/dot/dot.c:main`): it exits 1 and writes
nothing. Graphviz 16.1.1 exited 1 too, but wrote the half-laid-out document. The
port still renders these inputs, as 16.1.1 did.

The maintainer ruled on [#299](https://github.com/knowvah/dot-engine/issues/299):
not ported. On a layout error (`agerr` at error level) native `dot` 16.1.2
writes nothing and exits 1. The port renders the drawing and reports the error
through `console.error`, or to a handler set with `agseterrf`, as libgvc's
`gvLayout` followed by `gvRender` does. A drawing rendered after a reported
error comes from a layout that failed part way, so it can be incomplete.

A program that wants `dot`'s skip can build it from the error report:
install a handler with `agseterrf`, render, restore the previous handler (the
call returns it), and drop the drawing when the handler received the piece
`"Error"`. Each message reaches the handler in pieces: the level (`"Error"`
or `"Warning"`), then `": "`, then the text. The handler is process-wide,
not per render, and replaces the console: with no handler, errors go to
`console.error` and warnings to `console.warn`.

- The upstream change is in the command, not the library. In
  `cmd/dot/dot.c:main` (lines 70-77 at 16.1.2), the loop over input graphs
  calls `agreseterrors()` after `gvLayoutJobs` and calls `gvRenderJobs` only
  when it returns 0. The `-P` branch (`gvPluginsGraph`, lines 61-63) still
  lays out and renders without the check.
  `agreseterrors` (`lib/cgraph/agerror.c:185`) returns the highest error level
  `agerr` saw since the last reset and clears it, so a warning does not skip
  the render and an error does.
- No library function calls `agreseterrors`. At 16.1.2 its callers are `dot`
  (`cmd/dot/dot.c:71` and `:75`) and the Qt GUI `gvedit`
  (`cmd/gvedit/csettings.cpp:405`), two programs.
- So a program that links libgvc and calls `gvLayout` then `gvRender` still
  gets the drawing after a layout error. The port is a library and does what
  libgvc does.

The probe is `digraph { ordering=bogus; a -> b }`
(`plans/issue-299-render-skip-docs/harness/`):

| build | exit | output | error report |
|---|---|---|---|
| native `dot` 16.1.2 carried, `-Tsvg` | 1 | 0 bytes | stderr `Error: ordering 'bogus' not recognized.` |
| native `dot` 16.1.1 carried, `-Tsvg` | 1 | 1306 bytes | the same line |
| port, `renderSvg(src, 'dot')` | n/a | 1294 bytes, 2 nodes | `console.error`: `Error: ordering 'bogus' not recognized.` |
| port, with a handler set by `agseterrf` | n/a | the drawing | the handler receives `"Error"`, `": "`, `"ordering 'bogus' not recognized.\n"` |

With no native document there is nothing to compare, so each row below is an
oracle error, not a divergence and not an accepted delta. Not every
`oracle-error` row is a render skip: `2750`'s native exit comes from the
library ([16.1.3 inputs](#inputs-16-1-3)), so it is not in this table.

**`dot` survey, 26 ids**, by the first error layout reports. 25 were in the
survey at 16.1.1 (all conformant except `2781` and `2781_1`, which were
structural matches). The other 1 was admitted by
[#298](https://github.com/knowvah/dot-engine/issues/298): `2746`. The survey
re-run at 16.1.3 records it as an oracle error.

| first error | ids |
|---|---|
| `trouble in init_rank` | `1213-1`, `1213-2`, `1939`, `2471`, `2796` |
| `in checkpath, all bounding boxes are below threshold` | `2773`, `2773_1`, `2774`, `2774_1`, `2776`, `2778`, `2780` |
| `Edge length … larger than maximum … allowed` | `1314`, `2758`, `2776_1`, `2781`, `2781_1` |
| `in routesplines, Pshortestpath failed` | `1332`, `2470` |
| `in routesplines, Proutespline failed` | `2746` |
| `in routesplines, illegal values of prev … and next …` | `2723` |
| `lost … edge` | `1323`, `1323_1` |
| `Syntax error: non-space string used before <TABLE>` | `2516` |
| `No or improper image file` | `2619_1`, `2619_2` |

Four more ids, `1581`, `2761`, `2761_1` and `2825`, were in the table
(`install_in_rank`, and `rebuild_vlists: lead is null for rank 1`) until the
carried oracle took graphviz!5195 ([U2](#u2)). Native renders all four now, and
the port equals it since [#376](https://github.com/knowvah/dot-engine/issues/376). Their survey
rows stay oracle errors until the next full survey. On `2761` and `2761_1` the
port used to throw, because the layout of a packed component ignores a failed
crossing-minimisation step ([#235](https://github.com/knowvah/dot-engine/issues/235)). That
gap is still open in the code, but no known input reaches it any more.

Two more ids, `1328` and `2745`, were in the `trouble in init_rank` row until
the carried oracle took graphviz!5211 ([U3](#u3)). Native renders both now, with
a warning, and the port equals it since
[#377](https://github.com/knowvah/dot-engine/issues/377). Their survey rows stay
oracle errors until the next full survey.

Four more ids, `graphs-structs`, `tree-doc-infosrc-record`,
`tree-doc-dotguide-structs` and `tree-graphs-directed-structs`, were in the
`Pshortestpath failed` row until the carried oracle took graphviz!5265
([U12](#u12)). Native routes their record-port edge now, and the port equals it
since [#450](https://github.com/knowvah/dot-engine/issues/450). Their survey rows
stay oracle errors until the next full survey. `1332` and `2470` still fail, on
both sides: `triangulation failed` comes first, and the triangles made until
then are 9.8 and 450 pt away from the end point.
<!-- Code review: these distances and the four-end-point count of sfdp 241_0
come from an uncommitted findtri trace of libpathplan. Revisit if the figures
must be re-derived, for example when graphviz!5265 changes upstream. -->

Since
[#302](https://github.com/knowvah/dot-engine/issues/302) the port reports `2746`'s
`in routesplines, Proutespline failed` and `lost 00 1 edge` as native does, and
still writes a document where native writes none (the render skip, not
ported, [#299](https://github.com/knowvah/dot-engine/issues/299)); the
test is `src/layout/dot/proutespline-fail-2746.test.ts`.

Five more ids, `1879`, `2619`, `2821_0`, `2821_1` and `2821_2`, were listed in
the image row until
[#314](https://github.com/knowvah/dot-engine/issues/314): the harness ran native
from the repository root, where the images their inputs name are not found.
Native now runs from the corpus root, as upstream's test suite does, and the
port workers size images as native does
(`test/corpus/corpus-image-sizer.ts`). The survey re-run at 16.1.3 found all
five conformant, and they rejoined every walk.

**Every other walk.** The `-Tdot`, xdot, `json`, imagemap and `plain` walks and
all seven engine walks take their ids from the survey's conformant set. Of the
29 surveyed ids that stopped rendering at 16.1.2 (the 25 above, and `1328`,
`1581`, `2825` and `graphs-structs`, which render again), 16 were in that set, so those 16 are
no longer walked on any engine or format: `1213-1`, `1213-2`, `1323`, `1323_1`, `1328`, `1332`, `1581`,
`1939`, `2470`, `2471`, `2516`, `2619_1`, `2619_2`, `2796`, `2825` and
`graphs-structs`. Their accepted entries in the per-engine registries are
retired. Most of them still render natively on the other engines (89 of the
112 id and engine pairs), so the engines lose coverage they could keep.
<!-- Code review: the "89 of the 112" count was taken before #377 made 1328
render on dot, and before #450 made graphs-structs. Revisit if the other-engine pair counts are re-derived. -->
`1879` and `2619` were also off the walks until #314, and rejoined them at the
16.1.3 re-run; `1328`, `1581`, `2825` and `graphs-structs` rejoin them at the
next full survey.

**On the engine itself, 5 ids** (xdot, `json`, imagemap and `plain` rows, all
passing at 16.1.1):

| engine | ids | error |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters` (the port does not print this one yet, [#256](https://github.com/knowvah/dot-engine/issues/256)) |

The oracle-error registries label these five `native-crash`, because the
classifier has no other class for "every attempt failed"; native exits 1 with
no output and does not crash.

**Goldens, 3:** `pt-issue-31-inline`, `pt-issue-31-rubebe` and
`pt-issue-31-zuduxu` keep their graphviz 16.1.1 reference, because 16.1.2 and
16.1.3 write none (`test/golden/inputs/PROVENANCE.md`).

## Tracked long tail (`dot` attribute & edge-case)

At **defaults**, the `dot` engine matches the C binary to a tight deterministic
tolerance on the golden corpus (the `conformant` verdict; see the note at the
top). The remaining differences are the **long tail of attributes and
edge cases** — the historically hard part of any Graphviz port. Unlike the
accepted deltas above, these *will* be closed; they are tracked live, with
counts, in
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md):

| Category | What differs |
|---|---|
| **path-structure** | Edge spline routing in specific configurations (e.g. some flat-edge and dense-corridor cases). |
| **element-count** | A feature that emits extra/fewer SVG elements than C in certain graphs. |
| **color-stroke** | Stroke/fill emission differences for specific style attributes. |
| **parser-gap** | A small number of DOT inputs the parser does not yet fully accept. |

If your graph uses only common attributes and the `dot` engine, you are almost
certainly on the deterministic-tolerance match path. If a layout looks wrong, check `PARITY-dot.md` for
that input class — it is likely a tracked item with an oracle-pinned fix mission,
not an unknown.

> **Note on label-driven cases.** The text-measurement class (A2) is closed —
> no `dot` graph is accepted under it any more. A graph that sits at
> structural-match today is a tracked gap, not a font-metric delta.

### `concentrate=true` opposing-edge arrowheads

When `concentrate=true` merges an anti-parallel pair (`A->B; B->A`) into one
surviving edge, that edge must draw an arrowhead at **both** ends. This is now
ported (the `conc_opp_flag` branch of `arrow_flags`; see
`src/common/splines-clip.ts:arrowFlags`), so `graphs-b135`, `167`, and `2087`
match (the missing-arrowhead `element-count` divergence and its unclipped-spline
`@d` side effect are both gone).

Some concentrate graphs **retain a separate, pre-existing residual** that the
arrowhead fix does **not** address — it is a node **x-coordinate** position
delta (x-network-simplex / compass-port), not an arrowhead defect:

- **`graphs-b15`, `graphs-b69`** — the large record/cluster "elevator" graphs.
  Concentrate activates and merges correctly; the residual is a ~1pt node-x delta
  that amplifies into an `element-count`/spline `@d` difference. The arrowhead
  emission itself is now correct (b69 gains its missing arrowhead polygons). See
  the `b69-concentrate-undermerge` agent note for the x-coord root cause.
- **`1453`** — still diverges on a top-level `element-count` cause unrelated
  to the conc_opp_flag arrowhead.
- **`2825`** — at the time of this arrowhead fix, diverged on a top-level
  `element-count` cause unrelated to conc_opp_flag (no opposing-pair merge
  is triggered there); since closed by the fix-2825-rebuild-vlists mission,
  see A4 above. It lays out without an error since #376.

These are tracked x-coordinate / structural items, **not** arrowhead bugs.

### Layout-fidelity gaps from the 2.0 fidelity mission (neato, sfdp, fdp, twopi, circo)

The 2.0 fidelity mission made unported attribute values fail loudly (see the
`UNSUPPORTED_FEATURE` table in
[Errors and exceptions](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)).
It left the following, recorded in `plans/v2-fidelity/decision-journal.md`.

**Loud.** Only sfdp's `label_scheme=1` and `3` with `overlap=prism` or `false`, on
which native crashes ([below](#native-crashes-port-gaps)).

**Known gaps, still silent.** The port renders these without an error and
differs from native Graphviz. Found by the `v2-silent-gaps` mission
(`plans/v2-silent-gaps/decision-journal.md`); not accepted deltas.

- **`getAdjustMode`'s "Unrecognized overlap value" warning is not emitted.**
- **Rotated polygon vertices can differ from native in the last bits
  (irreducible: host math library).** `poly_init` orients each vertex with
  `atan2`, `hypot`, `sin` and `cos`. With bit-identical inputs, macOS libm and
  V8 return different last bits (e.g. `atan2(0x3fd6a09e667f3bce,
  0xbfd6a09e667f3bca)`: libm `…21d1`, V8 `…21d2`; `hypot` at the next vertex:
  libm `…fffd`, V8 `…fffe`), so a box with `orientation=20` gets vertex y
  `-18` in the port and `-17.999999999999996` natively. Native Graphviz itself
  varies with the platform's libm, and a browser cannot call it. The port's own
  arithmetic matches C (`RADIANS` order fixed; 776 of 1664 sampled vertex
  coordinates are bit-identical, the rest differ through libm only). Effect:
  exact-touch `polyOverlap` verdicts can flip; with native vertices every
  verdict matches.
- **sfdp can differ from native on macOS (irreducible: host libm `pow`).**
  Diagnosed with an instrumented native sfdp: positions stay bit-identical
  until one repulsive-force term, `pow(dist, 1 - p)` (`spring_electrical.c`,
  `p = -1` so `pow(x, 2)`), returns 1 ulp less than `x*x` from macOS libm
  (`pow(1.4116727416983157, 2)`: libm `1.9928199296540394`, correctly rounded
  `…396`; macOS `pow(v, 2) != v*v` for 20 of 16201 sampled `v`). That changes
  the iteration's `Fnorm` in the last bit; sfdp's adaptive cooling amplifies it
  into a different (often mirrored) layout. The port's `armPow` is ARM's
  optimized-routines `pow` (glibc ≥ 2.28), i.e. what Linux Graphviz computes;
  the macOS oracle is the outlier. Ruled out: seeding (explicit `start=` values
  match), `pcp_rotate` (same input gives the same output), positions and the
  attractive term (bit-identical). Example: a lone triangle `a--b; a--c; b--c`
  at the default seed.
- **fdp can differ from native through host libm `cos`/`sin`.** fdp follows
  Graphviz after 15.0.0 (hypot-distance repulsion, `Mlimit`), with the host
  libm's `hypot` reproduced bit-for-bit (`src/common/libm-hypot.ts`, 0
  mismatches on 400k samples). `atan2` at the cluster-port sites
  (`layout.c:getEdgeList`, `tlayout.c:initPositions`) is computed correctly
  rounded (`src/common/libm-atan2.ts`, 0 misses on 100k samples), which
  matches macOS libm except on the rare inputs where macOS is not correctly
  rounded (about 0.4% of random inputs; `windows-KW91` and `share-b106` meet
  one). dot's `conc_slope` (`splines.c`, under `concentrate=true`; port
  `concSlope`) calls the same model for its four `atan2` calls since
  [#370](https://github.com/knowvah/dot-engine/issues/370); every other `atan2`
  call uses `Math.atan2`. `cos`/`sin` at the port placement
  (`T_Wd * cos(alpha)`) are not modelled (ruling on #209), and a 1-ulp gap there
  between macOS libm and V8's `Math.cos`/`Math.sin` still moves the layout:
  macOS `cos(-2.3840764867756761)` is 1 ulp from V8's, and fdp's force loop
  amplifies that to about 3 in. The golden `parallel-cluster-ldbxtried`, the
  corpus rows `graphs-ldbxtried`, `tree-graphs-directed-ldbxtried`,
  `share-ldbxtried`, `graphs-b15`, `graphs-b51`, `2796`,
  `tree-doc-infosrc-plugins` and `tree-doc-dotguide-compound` (one cluster `bb`
  off by 1.6e-14) differ for that reason alone: with macOS's values injected
  they equal native (graphviz 16.1.3).
- **VPSC tie order follows creation order, not heap address.** Native
  `IncVPSC::splitBlocks` walks a `std::set<Block*>` ordered by heap address
  while inserting into it, and `CmpNodePos` breaks position ties by address,
  so native output for `overlap=vpsc|ipsep` and constrained `mode=ipsep`
  varies from run to run when positions tie (one case gave 21 distinct
  results in 300 runs). The port orders ties by creation order and always
  visits new blocks, so its output is deterministic. Sweep-event ties follow
  libc++: the port carries a port of its `std::sort`, so tie order matches
  native's. It equals a sampled native run on the tie cases checked. The one
  40-node case (`dir1 n40`) that once matched none of 29 sampled native
  results is explained: in 332 native runs the oracle's `libvpsc.a` gave 17
  distinct outputs, while a native copy ordering only `Blocks` by creation index
  gave 1 in 332, and the port equals that output bit for bit. Block address order
  is the whole difference for that case; the claim is measured on `dir1 n40`
  only (follow-up 110).


### `dim`, `dimen` and `z` (neato, sfdp)

neato and sfdp lay out in `dim` dimensions in every mode, clamped at C's
`MAXDIM` (10). `dim=3` alone lays out in 3-D but prints 2 coordinates;
`dimen=3` alone sets `dim` to 3 and prints 3; `dim=11 dimen=11` prints 10.
The z coordinate is available only through the `pos` and `z` attributes;
`getLayout` is unchanged. fdp, circo, twopi, osage and patchwork stay 2-D, as
the C forces. `mode=hier` above 2-D seeds from a (`dim`-1)-D layout through
`opt_smart_init` (`constrained_majorization.c:95`, `stress.c:874`), which is
ported; a `mode=hier` graph with no directed edge or no hierarchy now renders
instead of throwing. `mode=major start=self` still throws. The renderer branch
`GVRENDER_DOES_Z` (`lib/common/emit.c:1660,2734`) is not ported: it needs a
device that draws z, and no device here does.

### Native crashes and heap-address variation (part 10)

Each item states what native does and what the port does.

- **`mode=hier dim=3` with `len=0.001`.** Native dies by signal: 3 of 8 runs at
  19 nodes (SIGBUS) and 8 of 8 at 27 nodes (SIGBUS, SIGSEGV, SIGTRAP). The
  stack is `mfm_alloc` under `stress_majorization_kD_mkernel`, which shows heap
  corruption; the exact site is not proven. The port renders, and where native
  survives (19 nodes, 5 of 8 runs) it is byte-equal.
- **fdp's second layouts on one graph vary with heap addresses in native.**
  `deriveGraph` and `genPorts` compare node pointers
  (`lib/fdpgen/layout.c:466,501,637`). Over 12 native runs each, render 2 of
  `graphs-fdp` as `plain` falls in 2 classes (1 and 11 runs) and `1581` as `dot`
  in 2 classes (8 and 4 runs); the port is byte-equal to the 1-run `plain` class and
  within 5e-13 of the 4-run `dot` class. Native rebuilt with those three comparisons
  on `ND_id` repeats 8 of 8 and is byte-equal to the port on `plain`. One
  port-only choice: native's `attach_attrs` ends with `undoClusterEdges`
  (`lib/common/output.c:403-404`). The port's `json` and `json0` writers undo
  the proxies before writing, as C does; its `dot` and `xdot` writers read the
  `__0:` proxies, so for them the undo runs at the next layout, not at render.
  Fork issue: https://gitlab.com/knowvah/graphviz/-/work_items/4 (branch `fix/fdp-pointer-compare`).
- **neato on a subgraph.** Native exited 139 laying out either subgraph of the one graph tested, a plain
  subgraph and a cluster. The port returns output.
- **`sep` or `esep` without a number.** For an empty value, blanks or a lone `+`,
  `sscanf` returns EOF, which `parseFactor` (`lib/neatogen/adjust.c:1019`) takes for
  success: native goes on with two uninitialised numbers. The port reads no margin from
  the attribute, so the default margin applies.

### Native crashes and hangs in the 2026-12 ports {#native-crashes-port-gaps}

- **`label_scheme=1` or `3` with `overlap=prism` or `false` (sfdp).** Native
  crashes on every run: `get_edge_label_matrix` (`lib/sfdpgen/post_process.c`)
  leaves `x00` null for these schemes, and `StressMajorizationSmoother_smooth`
  reads it. The port throws `UNSUPPORTED_FEATURE`. Schemes `2` and `4` render, but
  native itself varied between runs on some graphs when last measured, with GTS
  ([U13](#u13)).
- **`splines=compound` with an edge that starts inside another node (fdp).**
  Native never ends: `Pobspath` (`lib/pathplan/cvt.c`) walks back from a
  node that has no predecessor and reads `dad[-1]`. The port ends that walk and
  draws the edge.
- **Edge weights whose cut values pass 2147483647 (dot).** Native adds cut values
  in an `int` (`treeupdate`, `lib/common/ns.c`). When such a sum wraps, native
  often loops forever or crashes. The port keeps the exact sum and draws the
  graph. Where native draws one too, the two were equal
  ([#403](https://github.com/knowvah/dot-engine/issues/403)).
- **`ratio` with edge labels under `neato -n2` or `-n3`.** Native reads label text
  that it has already freed, and crashes. The port keeps the labels.

### Part 11 outcomes

- **Long strings in `xdot` and `dot` output (closed).** Native breaks a quoted
  value with a trailing backslash after 128 columns, or after the root graph's
  `linelength` when that is 0 or at least 60 (`lib/cgraph/write.c:160-195,670-677`).
  The port now wraps `_draw_`-family strings the same way, byte-equal to native.
- **fdp `json` and `json0` with edges to clusters (closed).** Native undoes the
  cluster-edge proxies before writing json (`lib/common/output.c:403`); the port
  printed the `__0:` proxies and now undoes them first. Native 16.1.1 fdp
  exited 139 on `2717` in every format; 16.1.2 renders it, and since
  [#303](https://github.com/knowvah/dot-engine/issues/303) the port's `json`
  equals native's majority layout (native's `2717` varied between two at
  16.1.2; 16.1.3 gives only that one).
- **2-D `mode=sgd` (accepted, A1).** The port models macOS libm `hypot` at
  `lib/neatogen/sgd.c:223` with `src/common/libm-hypot.ts`. The layout still
  differs from native in the last bit of `exp` (`sgd.c:216`), by at most 0.01
  points on the graph tested. A macOS `exp` model is not planned (#133, PR 119).
  When a term's two nodes coincide, the layout is NaN as native's is
  ([#208](https://github.com/knowvah/dot-engine/issues/208); see
  [A6b](#a6b-degenerate-nan-layout)).
- **A subgraph rendered before its root, on fdp and osage (closed).** Native
  prints stored attribute values (a later render keeps an earlier one's
  `_draw_`, `_ldraw_` and `xdotversion`), prints `inf` and `nan` as C's printf
  does, and tests each edge's spline box against the page clip (`edge_in_box`,
  `lib/common/emit.c:2692`). The port now does all three and equals native,
  except one cluster bounding-box value at fdp's own drift (1.6e-11 against
  -3.3e-11). Native fdp itself varies with heap addresses
  (`lib/fdpgen/layout.c:466,501,637`), including the first render of
  `graphs-fdp`, so the comparison uses native with those comparisons removed.
  As a side effect, `1581` as svg gains two empty `<g id="edgeN">` groups for
  labelled self-loops, as native has them.

---

## Intentionally not ported (non-goals)

These are deliberate scope boundaries, not bugs. The library targets **SVG**
(plus the `json` / `xdot` / `dot` / `plain` / imagemap intermediate text formats).

- **Other output formats.** Raster (PNG/JPG/GIF/WebP/BMP), PostScript/PDF/EPS,
  and GUI/interactive backends are out of scope. Use the SVG output and convert
  downstream if you need a raster.
- **`page=` pagination for SVG.** Native `dot` does not paginate SVG either (the
  SVG device sets no pagination flag), so `page=` is a no-op on this path in both
  implementations — documented here only because it is a common point of
  confusion.
- **`gvpr`** (the graph-processing scripting language) — out of scope.
- **C++ convenience wrappers** (`cgraph++`, `gvc++`) — the C API is ported
  first; an idiomatic-TypeScript convenience layer, if wanted, would be a
  separate package.
- **`fontnames=svg|ps` in browser text measurement.** In a browser the
  canvas measurer builds its font from the PostScript alias's
  `fontnames=native` family list (`Times-Roman` → `Times, serif`), the same
  face the SVG emitter renders by default. `TextMeasurer` carries no graph
  context, so graphs that set `fontnames=svg` or `fontnames=ps` are measured
  against the native list while the SVG names the svg/ps family. Alias
  weights CSS does not define (`book`, `demi`, `light`, `medium`, `roman`)
  are emitted verbatim, as in C; browsers ignore them and render normal
  weight, and the measurer measures normal weight to match. Node output is
  unaffected (it never uses the canvas measurer).
- **Multi-graph input and the empty-input `NULL`.** `parse` and `renderSvg`
  read one DOT string the way cgraph's `agmemread` does. After the first
  graph's closing brace, `endgraph` (`lib/cgraph/grammar.y`) calls `aglexeof`
  (`lib/cgraph/scan.l`), which pushes an end-of-file token back, so nothing
  after that brace is lexed: trailing text, unterminated strings or comments,
  and further graphs are ignored without an error or a warning. The `dot` CLI
  instead calls `agread` again and renders every graph in a file, so a
  two-graph file gives two SVG documents there and one here (the port's
  render matches the CLI's first document on the multi-graph corpus files
  `1845`, `2835` and `graphs-multi`, which stay quarantined). To render
  several graphs, split the source and call `renderSvg` once per graph. For
  empty or comment-only input `agmemread` returns `NULL` and the CLI prints
  nothing; `parse` returns an empty undirected graph instead and `renderSvg`
  renders it, because the API returns one `Graph` and one SVG per call.
- **Skipping the render after a layout error.** Since graphviz 16.1.2, the
  `dot` command writes nothing and exits 1 when layout reports an error. No library
  function does this, so the port renders as libgvc's `gvLayout` and
  `gvRender` do and reports the error through `console.error` or `agseterrf`
  ([16.1.2 render skip](#render-skip-16-1-2),
  [#299](https://github.com/knowvah/dot-engine/issues/299)).
- **Native-only mechanics** replaced by browser-safe equivalents: dynamic
  plugin loading (`dlopen`) is replaced by static engine/renderer registration;
  filesystem reads (fonts, images, config) are replaced by caller-supplied
  callbacks (e.g. `setImageSizer`). Behavior is preserved; the mechanism differs.

- **Image type and `imagepath` warnings.** An image known only through `setImageSizer` (no resolver bytes) has no type, so it prints no `No loadimage plugin` warning; native always reads the file and so always knows the type. `GV_FILE_PATH` and `SERVER_NAME` are not honoured, and the host is never asked for the `imagepath` `<dir>/<name>` name.

---

## Reporting a divergence

If you find output that differs from C and is **not** an accepted delta above,
not in `PARITY-dot.md`, and not a non-goal, that is a bug worth reporting — the C
source is the spec, and unlisted divergences are treated as defects, not
accepted behavior.
