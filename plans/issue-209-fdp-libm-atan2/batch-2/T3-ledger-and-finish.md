<!-- SPDX-License-Identifier: EPL-2.0 -->

# T3: ledger, journals, squash

**Agent:** inline. **Depends on:** T2 (its measured row list).
**Commit:** `docs(T3): record the fdp atan2 model in the ledger`, then the squash.

## Write-set

| File | Change |
|---|---|
| `docs/known-divergences.md` | rewrite the bullet at lines 1689-1697 per [AD-5](../decisions.md#ad-5-update-the-ledger-bullet-in-place) |
| `docs-site/<locale>/divergences.md` (23) | the same bullet, translated; `sourceHash` refreshed |
| `plans/decision-journal.md` | one row: mechanism, files, gates, rows still drifting |
| `plans/issue-209-fdp-libm-atan2/decision-journal.md` | mission rows; README batch checkboxes and summary |
| `.agent-notes/issue-209.md` | new: Apple `atan2` is not correctly rounded everywhere (the planning sample and T1's 100k sample), the harness recipe |
| `.agent-notes/issue-142.md` | mark the "175 of 175" observation as qualified by issue-209's note (one line) |

## Steps

1. Bullet content (English; wrap at the file's width): fdp follows Graphviz after
   15.0.0, with the host libm's `hypot` reproduced bit for bit
   (`src/common/libm-hypot.ts`) and `atan2` at the cluster-port sites
   (`layout.c:getEdgeList`, `tlayout.c:initPositions`) computed correctly rounded
   (`src/common/libm-atan2.ts`), which matches macOS libm except on the rare
   inputs where macOS is not correctly rounded (about 0.4% of random inputs).
   `cos`/`sin` at the port placement are not modelled (ruling on #209): name the
   rows T2 measured as still differing and the golden
   `parallel-cluster-ldbxtried` if it still does (re-check its 251-of-252 count
   with the golden suite; keep the sentence only if true).
2. Carry it into all 23 locale pages (find the bullet by its
   `parallel-cluster-ldbxtried` mention), then `npm run docs:i18n-hashes` and
   `npm run docs:i18n-status` (`stale pages: 0`). Rerun gate 4.
3. Journals and notes as in the write-set. Journal the `conc_slope` issue number
   from T2.
4. **Squash:** `git tag issue-209/pre-squash`, `git reset --soft <base>`, one
   commit with `git -c commit.gpgsign=false commit -F <msgfile>`:

   ```
   fix(fdp): model libm atan2 at the cluster port sites

   getEdgeList and initPositions call libm atan2, and V8's Math.atan2
   misses the oracle's macOS libm in the last bit on about a tenth of
   inputs; fdp's force loop amplifies one ulp in a port angle into
   layouts hundreds of points apart. A correctly rounded atan2, written
   from published algorithms, matches macOS except where macOS itself
   is not correctly rounded. cos and sin stay unmodelled (ruling).

   Refs: #209
   ```

   Subject ≤ 72, lines ≤ 80, no attribution lines. Never push, rebase, sign,
   open a PR, or use `git stash`.

## Acceptance criteria

- Given the head, when `npm run docs:i18n-status` runs, then it prints
  `stale pages: 0`, and `grep -c "libm-atan2" docs/known-divergences.md docs-site/*/divergences.md`
  counts at least 1 in each of the 24 files.
- Given `git log --oneline <base>..`, when read after the squash, then it shows
  one commit, and `issue-209/pre-squash` holds the per-task commits.
- Given gates 1-4 after the squash, when run, then all pass.

## Observability requirements

N/A: documentation only.

## Rollback notes

Reversible: revert the squashed commit.
