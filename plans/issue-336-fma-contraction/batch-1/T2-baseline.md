<!-- SPDX-License-Identifier: EPL-2.0 -->

# T2: record the mission's baseline

**Context.** Every later task compares its output with the mission base and native.

**Write-set.** `../harness/baseline-corpus.txt`, `../harness/corpus-jobs.txt` (only
to drop a job whose native run varies or takes over a minute).

**Steps**
1. Oracle preflight, as the corpus scripts do; regenerate a missing `config8`.
2. Build the bundle of the **base sha**, not of the current head:
   `git archive <base> | tar -x -C $TMPDIR/base-tree`, link this checkout's
   `node_modules` into it, run `npm run parser:regen` there, then
   `npx esbuild src/index.ts --bundle --format=esm --outfile=$TMPDIR/base336.mjs`.
3. Run `compare.mjs base base probe-jobs.txt`; it must equal `baseline-probes.txt`.
4. When load allows, run it on `corpus-jobs.txt` (156 jobs) into
   `baseline-corpus.txt`. Rows with `base>0` are drift that predates the mission:
   look each up in the accepted lists and note which.
5. Time `1332` under dot, neato and sfdp with the base bundle: 10 renders to xdot
   in one process, take the fastest, and journal the times with the load. T7, T9 and
   T11 repeat this against the head, base and head interleaved.

**Acceptance**
- Given the base bundle twice, when compared, then `lost=0` on every job.
- Given the journal, then it lists the jobs with `base>0` and the three times.

**Observability:** N/A. **Rollback:** Reversible (harness files only).
