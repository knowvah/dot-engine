# T4: gates, targeted survey, journals, squash

**Agent:** inline. **Depends on:** T1, T2, T3.

## Gates (record each result in the mission journal)

1. `npm run typecheck`. 2. `npm test`. 3. `bash test/golden/gates.sh`.
4. `npx vitest run test/corpus test/docs`.
5. `git diff <base>..HEAD -- src/` must be empty; then the smoke bytediff is not
   run (the bundle is unchanged). Journal the empty diff.
6. The targeted survey below.

## Gate 6: targeted survey

**Chosen ids:** the 26 manifest ids that name a file
([planning](../harness/planning.md#which-corpus-inputs-name-a-file)). They are
the only inputs whose native output can depend on the working directory, and
the only ones whose port output can depend on the sizer. Add the 49 smoke ids
(`~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt`, read-only) as
controls.

Write `harness/image-survey.mts` in this brief. Run it with
`XDG_CACHE_HOME=$TMPDIR/xdg`; it uses no cache. Check `uptime` first.

1. **Controls (native only).** For each smoke id, svg on dot: native from the
   repository root and native from the corpus root are byte-identical.
2. **Image rows.** For each of the 26 ids, render native the way T1 now does
   (corpus-root `cwd`) and the port through the real workers
   (`render-one*.ts`, spawned with the walkers' environment) on:
   - dot: `svg` (survey comparator `compareSvg(…, 'deterministic')`), `xdot`,
     `-Tdot`, `json`, `map`, `plain`;
   - `neato fdp sfdp circo twopi osage patchwork`: `xdot`, `json`, `map`,
     `plain`.
   Use each walk's own comparator (`test/golden/compare-*.ts`) and the
   tolerance or nondeterminism handling its walk applies (for fdp/sfdp, run
   native twice where the walk would).
3. **Classify every row.** Pass when it equals native. Otherwise it passes only
   under the queue rules' "toward-native" exception. Compare it with the same
   row at base (repo-root native, no sizer): every changed line now equals
   native, and no line that equalled native at base differs. Report its
   diff-line counts against native at base and at head. Any other row:
   diagnose to a mechanism (stop conditions 3/4 in the README).
4. Write the table (id × format × engine → base verdict, head verdict, class)
   to `harness/survey.md`. Report 1 and 3 in the journal with counts.

Expected from planning: the 15 changed ids equal native in svg. The other 11
are unchanged on both sides. Formats and engines other than dot svg were not
measured.

## Journals and notes

- `plans/issue-314-native-cwd-images/decision-journal.md`: one row per
  decision and gate.
- One row in `plans/decision-journal.md` in the style of the #299/#303 rows:
  the mechanism (cwd and sizer), the result counts, AD-4's one-time re-render
  cost, and the five `parity.json` rows the maintainer's survey will move.
- `.agent-notes/issue-314.md`: the cwd-vs-own-directory finding
  (`graphs/*.gv` paths are relative to `tests/`), the port's raw-name `findPath`
  and why the sizer searches `imagepath` itself, and the stale failure record
  whose first line names no file.

## Issue comments

- #314: what changed, the survey counts, the five rows the next full survey
  moves, and the one-time cache re-render (AD-4). Do not close it.
- #335: one checklist line, "#314 resolved on `chore/issue-queue`
  (<squashed sha>)".
- A new defect found on the way: file it per the queue rules.

## Squash

1. `git tag issue-314/pre-squash`.
2. `git reset --soft <base>`.
3. One commit, `git -c commit.gpgsign=false commit -F <msgfile>`:

```
test(corpus): render image inputs with their images on both sides

The walks ran native from the repository root, so a relative image name
was never found: on 16.1.2 five ids were oracle errors and ten more were
judged against an image-less render. Native now runs from the corpus
root, as upstream's tests do, and the port workers register a sizer
that finds and sizes files as safefile and gvusershape.c do. Native
caches carry the invocation, so old renders are not reused.

Refs: #314
```

(Adjust the body to what landed; lines ≤ 80, subject ≤ 72, no attribution
lines, per the queue rules.)

## Acceptance criteria

- Given gates 1-4, when run on the squashed head, then each exits 0.
- Given the 49 smoke ids, when rendered natively from both directories, then
  all are byte-identical.
- Given the 15 changed ids on dot svg, when surveyed, then all equal native.
- Given any other image row, when surveyed, then it equals native or is listed
  as toward-native with its base and head line counts.

**Observability:** N/A, no new observable operations.
**Rollback:** Reversible (`issue-314/pre-squash` keeps the per-task history).
