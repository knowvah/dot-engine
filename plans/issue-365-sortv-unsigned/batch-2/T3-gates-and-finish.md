<!-- SPDX-License-Identifier: EPL-2.0 -->

# T3: gates, journal, squash

**Agent:** inline. **Depends on:** T1, T2.
**Commit:** `docs(mission): record the unsigned sortv read`, then the squash.

## Write-set

| File | Change |
|---|---|
| `plans/decision-journal.md` | one row (contents in step 4) |
| `plans/issue-365-sortv-unsigned/{decision-journal,README}.md`, `batch-*/overview.md` | mission rows, checkboxes |
| `.agent-notes/issue-365.md` | new: Darwin `sscanf` caps a numeric field at 512 characters and glibc does not; dot's components ignore a user `_cc_<n>` subgraph (#349) |

## Steps

1. Gates 1 to 4 on the head.
2. **Gate 5.** Check `uptime`; above 12, wait. Build both bundles: `npm run build:js` on
   the head, copy `dist/index.js` to `$TMPDIR/i365x/head.mjs`; the base from
   `git archive <base> | tar -x -C $TMPDIR/i365x/base`, with `node_modules` linked in and
   the parser regenerated (`npm run parser:regen`), to `$TMPDIR/i365x/base.mjs`. Then

   ```
   npx tsx test/tools/bytediff.ts $TMPDIR/i365x/base.mjs $TMPDIR/i365x/head.mjs \
     ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $TMPDIR/i365x/smoke.json
   ```

   The smoke list is the queue's, untracked in the main checkout and read-only here.
   Expect no diffs.
3. **Gate 6.** From the repo root:

   ```
   H=plans/issue-365-sortv-unsigned/harness
   B=$TMPDIR/i365x/base.mjs; N=$TMPDIR/i365x/head.mjs
   node $H/compare.mjs $B,$N $H/probes.txt
   node $H/compare.mjs $B,$N $H/dot-probes.txt
   node $H/compare.mjs $B,$N $H/reach.txt
   ```

   | List | Expected |
   |---|---|
   | `probes.txt` (30) | exit 0: head 0 on all 30; base non-zero on the `m1`, `m2`, `big`, `sp`, `cap` rows of each engine (15) and 0 on the rest |
   | `dot-probes.txt` (10) | exit 1: head equals base on every row (non-zero on 6, 0 on `big`, `cap`, `neg4g`, `empty`). AD-4 |
   | `reach.txt` (36) | exit 1: head equals base on every row. In planning the base was 0 on 35 rows and 13 on `sfdp\|@1896` (a difference older than this mission, packmode `clust`, which never reaches the read) |

   How the ids were chosen: `probes.txt` and `dot-probes.txt` hold every engine whose
   components come from `ccomps`, `pccomps` or `cccomps` with a `_cc_` / `_neato_cc` name
   a user can declare (twopi, sfdp, neato; dot), times the ten value classes of
   `../decisions.md#planning-evidence`. `reach.txt` is every corpus input with a
   `packmode` (`grep -l packmode` over `tests/`: `1896`, `2592`, `2683`, `2768*`,
   `2769*`) on dot, neato, twopi and sfdp. None of them has the `u` flag, so none reaches
   the changed read; they check that the array path is otherwise unchanged. fdp and circo
   pack derived graphs whose component names a user cannot reach, and osage reads `sortv`
   elsewhere (`late_int`).
4. **Journal row:** mechanism (`parseInt` and a negative-to-0 map where C reads `%u`),
   origin (`src/layout/pack/index.ts:225` and `src/layout/dot/pack-components.ts:390` on
   the base), chain (a wrapped value sorts the component last in `arrayRects`), ruled out
   (the sort: AD-3 and the forged run; glibc vs macOS: AD-2); the dot gap and the #349
   comment; probe and reach counts; gate results.
5. **Squash:** tag `issue-365/pre-squash`, soft-reset to the base as the queue rules say,
   then one commit with `git -c commit.gpgsign=false commit -F <msgfile>`:

   ```
   fix(pack): read sortv as unsigned as graphviz 16.1.3 does

   Graphviz 16.1.3 reads a component's sortv for array packing with
   sscanf("%u"), so a negative value wraps (-1 is 4294967295) and the
   component sorts last. The port read it with parseInt and used 0 for
   a negative value.

   scanfUnsigned ports the %u read as macOS libc does it, including its
   512-character field limit, which glibc does not have; the oracle is
   the macOS build. putGraphs and dot's cluster-aware packer use it.

   Refs: #365
   ```

   Subject ≤ 72, lines ≤ 80, no attribution lines (queue rules).

## Acceptance criteria

- Given the two bundles, when gates 5 and 6 run, then the results are the ones above.
- Given `plans/decision-journal.md`, when the maintainer reads the row, then they know what
  changed, which engines show it, and why dot does not yet.
- Given `git log --oneline <base>..` after the squash, then it shows one commit, and
  `issue-365/pre-squash` has the same tree.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the squashed commit.
