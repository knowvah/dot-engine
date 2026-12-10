# Decisions: issue #318 (agerrorf / agwarningf audit)

Base `6d396ef84a18d594534eeeeed223a5252c1c08e0` (`chore/issue-queue`), oracle
carried 16.1.2 (ADR-0004, ADR-0003). Planning numbers come from
[harness/results/c-sites-planning.tsv](harness/results/c-sites-planning.tsv):
280 `agerrorf` / `agwarningf` / `agerr(AGPREV, …)` call sites in
`~/git/graphviz-16.1.2/{lib,plugin}`; 148 have no counterpart text in the port's
code (comments excluded), 125 do, 7 are format-only (`"%s"`) and undecided.

## Auto-confirmed (unattended)

| # | Decision | Taken | Rejected |
|---|---|---|---|
| AD-1 | Mission scope | C files of the 11 children + #318's checklist lines + the scanner (below) | all 148 at once; children only |
| AD-2 | Scanner extension | new `CKind`s `agwarningf`, `agerr-prev`; ids of existing rows unchanged | a separate inventory file |
| AD-3 | Where a verdict lives | registry row: `class` `mirror` for ported, `note` for every other row of the new kinds | a markdown table only |
| AD-4 | Port-only catches around `routeSpline` | remove both (C has none) | keep (#302 AD-4) |
| AD-5 | Control flow after a ported error | message only; C's existing return already mirrored; render skip stays unported (#299) | port dot.c's render skip |
| AD-6 | Trailing `\n` in port literals | fitness test over `src/`; fix every hit | fix #246's site alone |
| AD-7 | `__LINE__` in `install_in_rank` | literal 16.1.2 line numbers, as #323 did for routespl | compute or omit |

### AD-1: scope

**Context.** #318 is labelled `file-audit` but names a call-site class, not a
file. The queue rules: "If the file is too large for one mission, split by
function group in the brief and say which groups remain; do not narrow the
audit to the children."

**Decision.** This mission audits every diagnostic site in the C files the
children and the checklist comments live in, plus the scanner of the issue's
method step 1 and a registry verdict for every site in every file:

| C file | Sites without port text | Children / comments |
|---|---|---|
| `lib/common/shapes.c` | `unrecognized` :365, `poly_init` :2117, `poly_port` :2894, `record_init` :3682 :3693, `record_port` :3747 | #216, #269 |
| `lib/dotgen/compound.c` | :65, :90, :282, :310, :320, :368, :378 | #217, #285 |
| `lib/dotgen/cluster.c` | `mark_clusters` (text exists; name wrong) | #225 |
| `lib/common/postproc.c` | `addXLabels` :478 :491 :504 :517 | #243 |
| `lib/neatogen/neatosplines.c` | `spline_edges_` :622 :624 :658, `spline_edges0` :808; `makeSpline` catch | #245, comment |
| `lib/neatogen/multispline.c` | `genroute` catch | comment |
| `lib/ortho/ortho.c` | `orthoEdges` trailing `\n`; :648, :1341 invariants | #246 |
| `lib/common/utils.c` | `checkCompound` :807 :820 :825 :835 :845 | #255 |
| `lib/fdpgen/layout.c` | `deriveGraph` :418, `mkClusters`/coords :325 | #256 |
| `lib/neatogen/neatoinit.c` | `user_pos` :122; :298 :307 :529 :1357 (`-n` mode) | #270 |
| `lib/common/ns.c` | `init_rank` :169 :172; invariants :60 :71 :79 :103 :806 | comment |
| `lib/dotgen/mincross.c` | `install_in_rank` :1140 :1160 :1166 :1171; :343 | comment |

Every other site gets a registry note: `deferred: #318 group <G>` or `not
needed: <reason>` (groups in [README.md](README.md#remaining-groups)).

**Rejected.** All 148 at once: about 70 reachable sites across 30 files, each
needing a probe and a native-stderr test, is several missions of work. Children
only: forbidden by the queue rules.

**Consequences.** #318 stays open after this mission (footer `Refs:`); its
next mission starts from the registry notes `deferred: #318 group …`.

### AD-2: scanner extension

**Context.** `test/tools/failure-sites/scan.ts` `SITE_SPECS` matches `agerrorf(`
and `agerr(AGERR` (the latter only when the next same-block `return` fails;
16.1.2 has no `agerr(AGERR` call). It has no warning kinds.

**Decision.** Add `CKind`s `'agwarningf'` (regex `agwarningf\s*\(`) and
`'agerr-prev'` (`agerr\s*\(\s*AGPREV\b`), and `agerr(AGWARN` folded into
`'agwarningf'` if any exists (none in 16.1.2). Row ids are
`<file>#<function>#<kind>#<n>`, so existing `agerrorf` ids do not move.
`callMessage` already takes the first string literal; extend it to join
adjacent literals (`"a" "b"`), which C uses at `compound.c:310`.

**Rejected.** A second inventory file: the registry already joins C sites to
port symbols by `@see`, carries hand fields across regeneration, and has a
fitness test.

**Consequences** (recorded after the #318 code review). The promise covers
C-keyed rows (`lib/…`, `plugin/…`): none moved or left. Port-only rows
(`port#<file>#<symbol>#<n>`) are keyed by port symbol and are not covered: 21
left the registry, because their sites now join a C row by `@see` or, for the
two `routeSpline` catches, were removed (AD-4). The adjacent-literal join
changed `c.message` on 9 existing rows in place, ids unchanged. Ordinals count
per (file, function, kind), so a re-baseline that adds or removes a call in a
function renumbers that function's later rows; carry their notes by hand.

### AD-3: where a verdict lives

**Decision.** For every row of kind `agerrorf`, `agwarningf`, `agerr-prev`:
`class: 'mirror'` when the port prints C's text at C's site and a test pins it
(note names the test file); otherwise a non-empty `note` starting `not
needed:` or `deferred: #318 group`. A new case in
`test/corpus/failure-sites.test.ts` enforces it (the issue's "no reachable
site is `not-ported` without a journaled reason").

**Rejected.** A markdown table only: not enforced, drifts.

### AD-4: port-only catches

**Context.** #318 comment of 2026-12-04: `SplineHelper.tryRouteSpline`
(`src/layout/neato/splines.ts:486-503`) and `routeMember`
(`src/layout/neato/multispline.ts:311-330`) catch any throw and print C's
failure text; C has no catch. "Remove the catch, or decide what a port fault
there should do." Since #302 `routeSpline` reports C's failure as `[]` and
`src/pathplan` has no `throw`; the reach scan found the catches fire on no
corpus id.

**Decision.** Remove both catches. A throw under `routeSpline` is a port bug
and propagates; `src/render/public.ts:92` turns it into `InternalError` with
`cause`, the graceful-failure contract for port faults.

**Evidence.** CLAUDE.md: "Port every branch" and "When in doubt … keep the C
behavior"; C has no catch; the catch hides the cause, which the comment calls
out. **Rejected:** keep (prints a C message for a non-C condition and drops
the edge). Update the "a throw" test cases to expect the throw.

### AD-5: control flow after a ported error

**Decision.** Each task adds the message where C prints it and keeps the port's
existing control flow when it already mirrors C's (`deriveGraph` returns
failure, `record_init` re-parses as `\N`, `user_pos` ignores the pos,
`install_in_rank` returns -1). Where the port's flow differs from C's after
the site (for example `addXLabels`'s `continue`, #243), port C's flow too:
it is part of the function being audited. Native 16.1.2 renders nothing after
a layout error (exit 1); the port keeps rendering (#299 ruling, ADR-0004
outcome). Tests compare stderr only on such rows.

### AD-6: trailing newline literals

**Context.** `src/common/agerr.ts` AD-7: call sites strip C's trailing `\n`.
#246 (`src/ortho/index.ts:148`) keeps it; planning found the same in
`src/layout/neato/poly.ts:262,300` (`makeAddPoly` / `makePoly`).

**Decision.** A fitness test parses every `agerrorf(` / `agwarningf(` /
`agerr(` call in `src/` (multi-line, string or template literal) and fails when
its message literal ends in `\n`; `agerrPartial` is exempt. Fix every hit.

### AD-7: `install_in_rank`'s `__LINE__`

**Decision.** Print 16.1.2's literal `__LINE__` values (`1141`, and the others
read from `lib/dotgen/mincross.c`), as #323 did for `routesplines_`'s `line
340`/`374`. `.agent-notes/issue-323.md` records that these move with the C;
add the mincross values there.

## Baseline (planning, 2026-12-10)

`npm run typecheck` exit 0; `npm test` see [decision-journal.md](decision-journal.md)
row P1. Oracle `config8` present in both carried GVBINDIRs. Load 9-10.

## Rollback

Reversible: one squashed commit on the queue branch; `git revert` or drop
before merge. No data, API or format contract changes (stderr text only, plus
two removed catches whose throw becomes `InternalError`).
