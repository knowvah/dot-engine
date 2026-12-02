# T3: pin the two upstream fixes the port already has

## Context

#298 says two 16.1.2 fixes need no port change but should be confirmed:

- **`build_ranks`, `d4bffbb00`** (upstream 2762): `lib/dotgen/mincross.c:1226`
  walks `GD_nlist(g)` backward only while `ns != NULL`. Port:
  `buildRanksFindStart` (`src/layout/dot/mincross-build.ts:277-282` at planning)
  already loops `while (ns !== undefined && ns.info.next !== undefined)`.
  Corpus `2762`/`2762_1` exercise it end to end (T2 measures them).
- **`makeCompoundEdge`, `2ffee4000`** (upstream 2874): `lib/dotgen/compound.c`
  `lhead` block. (1) No segment crosses the head cluster box: clip to `bez->ep`
  only when `eflag`; leave `endi` alone when `endi == size - 1` and no `eflag`.
  (2) Spline starts inside the box: clip against `bez->sp` only when `sflag`.
  Port: `clipHeadNormal` (`src/layout/dot/compound.ts:90-106`) has
  `endi === size - 1 && bez.eflag` / `else if (endi < size - 1)`;
  `applyHeadClip` (`:109-119`) has `bez.sflag && !inBoxf(bez.sp, bb)`.

Upstream's `test_2874` (`~/git/graphviz-16.1.2/tests/test_regression.py:7313-7331`)
renders two inline sources and only checks that dot does not abort. Planning: on
both, port svg equals native 16.1.2 carried (header aside) and both print
nothing on stderr. Decision: [AD-3](../decisions.md#ad-3-port-test_2874-as-a-pinned-vitest-test-not-a-corpus-file).

## Task (TDD)

1. Capture native 16.1.2 carried `-Tplain` stdout and stderr for both sources
   (`GVBINDIR=/tmp/ghl1612-carried`). If plain does not show the clipped end
   point (compare with the unclipped spline), pin `-Tsvg` path data instead.
2. Write `src/layout/dot/compound-lhead-no-arrow-2874.test.ts`, modelled on
   `no-out-edge-2765.test.ts`: header comment (upstream issue, both commits'
   meaning, `@see lib/dotgen/compound.c:makeCompoundEdge`, capture command),
   the two sources verbatim, the native strings, and per source: the port's
   plain equals native, `console.error` is not called. Add a branch assertion per
   source with a spy or a direct call so the test proves it reaches
   `clipHeadNormal` with `eflag` false and no crossing (source 1) and
   `applyHeadClip` with `sflag` false and `list[0]` inside the box (source 2).
   This is a pin, not a red test: say so in the header, as the 2765 test does.
3. **Red check.** Temporarily revert each guard in a scratch edit (drop
   `&& bez.eflag`; drop `bez.sflag &&`) and confirm the matching case fails;
   restore. Journal both results. Do not commit the scratch edit.
4. `buildRanksFindStart`: find an existing test with a non-root graph whose
   `nlist` is `undefined` (`ns.branch.test.ts`, `mincross-build*.test.ts`). If
   none, add one case to the nearest existing `mincross-build` test file:
   `buildRanksFindStart(sub)` on a subgraph with no nodes returns `undefined`.
5. Check both port sites' `@see` comments name the 16.1.2 C (add the commit
   hash in a comment if missing; no behaviour change).

## Write-set

`src/layout/dot/compound-lhead-no-arrow-2874.test.ts` (new); the nearest
existing `src/layout/dot/mincross-build*.test.ts` (one case, only if step 4 finds
none); comment lines only in `src/layout/dot/compound.ts` and
`src/layout/dot/mincross-build.ts` (step 5).

## Read-set

`src/layout/dot/no-out-edge-2765.test.ts:1-70`, `src/layout/dot/compound.ts:60-130`,
`src/layout/dot/mincross-build.ts:270-300`, `git -C ~/git/graphviz-16.1.2 show -w 2ffee4000 d4bffbb00`.

## Acceptance criteria

- Given `test_2874` source 1 (no head arrow, no crossing), when the port renders
  it, then its plain output equals native 16.1.2 carried's and nothing is printed.
- Given `test_2874` source 2 (no tail arrow, spline starts inside), when the
  port renders it, then its plain output equals native's and nothing is printed.
- Given either guard removed in a scratch edit, when the test runs, then the
  matching case fails.
- Given a subgraph with an empty `nlist`, when `buildRanksFindStart` runs, then
  it returns `undefined` (existing or new test, named in the journal).

## Quality bar

Commit `test(T3): pin upstream 2874 and 2762 fixes`. 30-line function limit and
500-line file limit (hook-enforced) apply to the test file.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (tests and comments only).
