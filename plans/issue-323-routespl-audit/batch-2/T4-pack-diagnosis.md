# T4: diagnose #277 (pack + flat-adjacent ported edge)

## Context

`digraph { pack=true; {rank=same; a; b} a:s -> b:n; c -> d }`
(`harness/probes/c277-pack-small.gv`): port and native disagree in dot and xdot
(stderr equal, both empty). Planning facts (base `0fd71f5e`, 16.1.2 carried):

- Both arms order the rank `b`, `a` under pack (`a` x=99, `b` x=27), the
  reverse of no-pack.
- Native's `a:s -> b:n` is the no-pack route mirrored: leaves `a`'s south
  (`99,12.008`), ends `e,27,50.65`. The port's leaves `a`'s east side
  (`118.32,18`), goes over the top, ends at `b`'s west side (`e,7.6793,18`).
- The node y and bb differences follow from pack translating each component by
  its bb, which includes the edge (native's dips below the rank, the port's
  rises above it).
- `makeFlatAdjEdges` (`src/layout/dot/splines-flat.ts:362`) runs once, `cnt=1`,
  in both arms (temporary trace, reverted).
- Controls equal native byte for byte: no pack (`a` left of `b`), no pack with
  `b` left of `a` (`c277-reversed-nopack`, `c277-reversed-invis`), pack without
  ports, pack without the flat pair.

So the difference needs pack **and** the aux route of a flat-adjacent group.
No routespl.c function picks a side or an orientation (AD-6), but that is to
be shown, not assumed.

## Task

Find the first point where the port departs from native, per diagnosis mode:

1. Copy the tree to `$TMPDIR` (`rsync -a --exclude node_modules`, symlink
   `node_modules`) and instrument there; never edit the worktree's `src/` for
   this. Build an instrumented native in `$TMPDIR` (rsync
   `~/git/sseely/graphviz-carried-1612`, rebuild only what is needed) with
   `fprintf(stderr)` dumps mirrored on the port side.
2. Dump, for both arms (pack, no-pack): the aux graph's node order and
   positions after `dot_position`, each aux edge's `path` boxes and ports as
   `routesplines_` receives them (the port's `setRouteDump` S1–S4 stages give
   this side), the aux spline, and the points `make_flat_adj_edges` copies
   back (its rotate/translate step). Also `ND_order`/`ND_coord` of `a` and
   `b`, and the edge's tail/head port `p` and `side`, at
   `make_flat_adj_edges` entry.
3. The first dump line that differs is the departure. State the mechanism,
   origin `file:line` (C and port), causal chain, ruled out.

## Outcome

- **Origin in a routespl.c function:** fix it after T3's commit, in T3's
  write-set, with a test that pins `c277-pack-small` dot and xdot to native.
  Add `#277` to the squash commit's `Refs:`.
- **Origin elsewhere** (the expected case): comment on #277 with the artifact
  and `C: lib/<dir>/<file>.c:<function>`; leave #277 open; remove nothing from
  the audit except listing it under "not resolved" with that reason. Save the
  dumps under `harness/t4/`.
- **No departure found after step 2's dumps:** journal what was ruled out and
  the next instrumentation point; #277 is "not resolved" with that state. Not
  a halt: it blocks only this child.

## Write-set

`plans/issue-323-routespl-audit/harness/t4/*` (dumps, notes); a comment on
#277. Instrumented copies live in `$TMPDIR` only.

## Read-set

- `~/git/graphviz-16.1.2/lib/dotgen/dotsplines.c:make_flat_adj_edges`
  (and its callers), `~/git/graphviz-16.1.2/lib/dotgen/dotinit.c:doDot`
  (the pack loop)
- `src/layout/dot/splines-flat.ts:150-380`
- `src/common/splines-routespl.ts:29-63` (route dump)
- `plans/issue-187-flat-adj-rc/README.md` (the aux path's rc handling)
- `decisions.md#ad-6`

## Acceptance

- Given the dumps, then the journal row names the first differing value with
  both sides' numbers, and the artifact (mechanism, origin, chain, ruled out).
- Given a non-routespl origin, then #277 carries the artifact and the report
  lists #277 as not resolved, with the C file and function.

## Observability / rollback

N/A — diagnosis only (or, if routespl.c, as T3). Reversible.

## Commit

Only `harness/t4/` notes: `docs(T4): record the #277 pack divergence diagnosis`.
