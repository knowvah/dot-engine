# T2: re-reduce the 2796 lost labelled flat edge fixture (#278)

## Context

`src/layout/dot/__fixtures__/2796-flat-labeled-lost.dot` was ddmin-reduced from
`tests/2796.dot` against native 16.1.0. On 16.1.2 native gives
`Error: trouble in init_rank` and its node list, and no lost edge
(`harness/native/c278-2796-reduced.err`); the port still prints the 16.1.0
text (`Pshortestpath failed`, `lost 39 43 edge`). The test
`routing-failure-once.test.ts` case "lost labeled flat edge (make_flat_labeled_edge
pn == 0)" now pins a path native does not take. The full `tests/2796.dot`
still loses `3 16` on both sides (native also prints `trouble in init_rank`
first and two pathplan lines; the port does not: a known x-aux divergence,
`.agent-notes/2796-ns-inputs-verification.md`).

## Task

1. Write `harness/ddmin.mjs`: line-granularity ddmin over a DOT file (keep the
   graph header and closing brace; drop statement lines), predicate run in
   child processes (native via `test/corpus/oracle-paths.mjs`, port via a
   bundle as `harness/compare.mjs` does). Cache predicate results by content
   hash. Check `uptime` before starting; above 12, wait.
2. Predicate (AD-7), preferring (a): native and port each print exactly one
   `in routesplines, Pshortestpath failed` and the same single
   `lost X Y edge`; native prints no `trouble in init_rank`; the port's lost
   edge is the labelled flat edge of `makeFlatLabeledEdge` with no points
   (check with a temporary trace in a `$TMPDIR` copy of the tree, as in
   batch 2's T4, never in the worktree while another task edits `src/`).
   Fall back to (b), `init_rank` allowed, only if (a) yields nothing from the
   full file; journal which.
3. Replace the fixture with the result; update the case's `lost` list and its
   comment (16.1.2, the predicate used). Save native stdout/stderr/exit as
   `harness/native/c278-reduced-1612.{out,err,exit}`.
4. Per the queue rules, the 2796 `init_rank` divergence is a defect without an
   open home (searched at planning: none): file it as a `follow-up` with
   `C: lib/dotgen/position.c:make_lrvn` on the first line and the
   `.agent-notes/2796-ns-inputs-verification.md` evidence, unless one exists by
   then.

## Write-set

`src/layout/dot/__fixtures__/2796-flat-labeled-lost.dot`,
`src/layout/dot/routing-failure-once.test.ts`,
`plans/issue-323-routespl-audit/harness/ddmin.mjs`,
`plans/issue-323-routespl-audit/harness/native/c278-reduced-1612.*`.

## Read-set

- `src/layout/dot/routing-failure-once.test.ts:1-110`
- `plans/issue-188-edgeinfo-lost/harness/probes/r4-flat-labeled-lost.gv` (the
  16.1.0 reduction, for its shape)
- `harness/compare.mjs` (child-process render, stderr capture)
- `decisions.md#ad-7`

## Acceptance

- Given the new fixture, when native 16.1.2 lays it out, then its stderr has
  one `Pshortestpath failed` and one `lost X Y edge` (and, under (a), no
  `init_rank`).
- Given the new fixture, when the test runs, then `failures: 1` and
  `lost: ['X Y']` hold, and the port's routing-failure lines equal native's.
- `npm test` passes.

## Observability / rollback

N/A — test-only. Reversible.

## Commit

`test(T2): re-reduce the 2796 lost labelled flat edge on 16.1.2`
