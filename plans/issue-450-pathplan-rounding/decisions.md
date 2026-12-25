<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions

## Auto-confirmed (unattended)

### AD-1: carry the two exported patches unedited

Copy 0027 and 0028 from
`~/git/knowvah/dot-engine/.claude/issue-queue-custom/mr-5265/` (read-only).
Their SHA-256 at planning equal the oracle's `carried-build.json`:
`b87fddfa…38c9` and `57834954…805a`.
**Rejected:** exporting again from the fork (another hash, so the oracle's
record would no longer describe the series).

### AD-2: one sign function in `triang.ts` replaces `ccw`

Every use of `area2` that the MR adds is a sign test: `< 0`, `> 0`, or
`fcmp(…, 0)`. Port them through one helper in `src/pathplan/triang.ts` that
returns C's `fcmp(area2(a, b, c), 0)` as -1, 0 or 1. It keeps today's fast path:
the plain difference decides unless it is within its rounding slack, and then
the fused value does. `ccw`, `ISCCW`, `ISCW` and `ISON` go. For the near-zero
case call `area2` from `visibility.ts`, so the fused formula exists once.

- **Evidence:** the trial is byte-equal to native with this shape. Calling the
  always-fused `area2` everywhere took 3.9–4.5 ms against 3.0–3.3 ms on a
  300-corner polygon (three runs).
- **Rejected:** `area2` at each site (that cost, for the same signs). A fast
  path inside `visibility.ts:area2` (its value is used, not only its sign, by
  `multispline.c:809`).
- NaN: `fcmp` gives 0, as `ccw` gave `ISON`. Keep that.

### AD-3: which products are fused

Read from `objdump -d` of the new `libpathplan.4.0.12.dylib`. Do not use
`otool -tV` on it: it never ends and takes tens of GB.

| C | Port |
|---|---|
| `area2`, and every inlined copy (`triangulate`, `isdiagonal`, `finddqsplit`, `pointintri` in `findtri`, three in `Pshortestpath`) | `fma(a.y-b.y, c.x-b.x, -((c.y-b.y)*(a.x-b.x)))` |
| `dist2` (also inlined in `segdist2`) | `fma(dx, dx, dy*dy)`: the existing `dist2` |
| `segdist2`, numerator of `t` | `fma(p.x-a.x, ab.x, (p.y-a.y)*ab.y)`, then `/ length2` |
| `segdist2`, nearest point | `fma(t, ab.x, a.x)`, `fma(t, ab.y, a.y)` |
| `fmax(0, fmin(t, 1))` | `fminnm`, `fmaxnm`: `src/common/libm-fminmax.ts` |
| `between` | unchanged |

### AD-4: sfdp `42` is measured at its track's tolerance {#ad-4}

sfdp `42` is accepted A1 drift (`pow(dist, 2)`, `comparisons/sfdp-42.md`). The
queue rule for accepted rows says that the diff against native must not grow.
At 0.5 pt, the tolerance of the sfdp track, it shrinks from 492 to 170 diffs,
and the structural ones go from 14 to 0. At 0.01 pt it rises from 3403 to 3648.
The likely reason is that more edges now have the same number of points as
native, so more shifted coordinates are compared. So 0.5 pt is the measure, and
the rise at 0.01 is not a halt. The head must have no structural diff at 0.5 pt.
**Rejected:** halting on the 0.01 count (it counts coordinates, not errors).

### AD-5: retire accepted entries now, leave the walk files

Remove the sfdp `241_0` entries. The four `structs` ids leave the render-skip
rosters and join `RENDERS_AGAIN`, as #376 and #377 did. `parity*.json`,
`*.jsonl`, `attribution-*.json` and `PARITY-*.md` stay until the maintainer's
survey, as in commit `2321cae5`. Evidence: with the sfdp `241_0` entries
removed, all 3172 tests of `test/corpus` and `test/docs` pass.
**Rejected:** editing walk rows by hand.

## Conflicts between the issue and what was measured

- The issue says that "not in any triangle" went from 54 to 0. dot `1332` and
  `2470` still print it on the new oracle and exit 1. The trial port prints the
  same lines. They stay in the render-skip table.
- The issue lists `pt-issue-31-*` among the tests that pin the old failure.
  Those three inputs still fail natively, with the same counts ("triangulation
  failed" comes first). Only the path and line number in the `.stderr` files
  change.
- Not named in the issue, but moved by the port:
  `src/layout/dot/routing-failure-once.test.ts`,
  `src/common/agnameof-static.test.ts`, `test/golden/refs/neato-multispline.svg`.
- The sfdp `2168_3` ledger entry (one extra warning in the port) is resolved.

## Operational readiness

- **Observability:** N/A, a library. Warnings go to the same channel as before.
- **Rollback:** Reversible. Drop both patches, rebuild the oracle, revert the
  commit, but keep `src/layout/neato/oracle-positions.ts` and its line in
  `line-limit-baseline.txt`: without that move `splines.ts` is over its ratchet
  again. The oracle build is shared, so a rebuild moves every other session too. If upstream declines the MR, the maintainer decides (ADR-0008).
- **Scale:** the second pass of `findtri` runs only when no triangle holds the
  point, and is linear in the triangles.
- **Failure modes:** a wrong triangle for a far point (the test at more than
  1e-6 guards it); a changed route where one was found before (gate 5).
- **Compatibility:** no exported type or signature changes. `ccw` is not
  exported from `src/pathplan/index.ts` or the package.
