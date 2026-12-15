# T5: verdicts, follow-ups, gates, squash

## Context

T1 to T4 are committed. This task gives every row a verdict, files what is
outside the files, proves the mission, squashes it and reports.

## Write-set

`harness/verdicts.md`, `harness/results/`, `harness/name-readers.md`, this
plan's `decision-journal.md`, `plans/decision-journal.md` (one row),
`.agent-notes/issue-404.md`, the README's batch table, `@see` comments in any
port file (push-forward).

## Acceptance (Given/When/Then)

- Given `harness/verdicts.md`, then every row has a verdict (ported here with
  its `@see`, already ported under another name with the `@see` added, or not
  needed with the reason), and each `@see` named exists in `src/`.
- Given the head, when gates 1 to 4 run, then each exits 0 (5/5 for gate 3).
- Given gate 5, then no changed output, or each change listed under one of the
  queue rules' exceptions.
- Given gate 6, then every probe meets survey.md's expected head value.
- Given the squash, then `git diff issue-404/pre-squash HEAD` is empty and
  `git log <base>..` shows one commit.

Observability: N/A. Rollback: reversible (the tag keeps the task commits).

## Verdicts

Fill `harness/verdicts.md`. refstr.c's dictionary (`refstr_eq`, `strdict_*`,
`refdict`, `refstrbind`, `agstrbind_text`, `agstrdup_internal`,
`agstrdup_text`): JavaScript strings are compared by value, and the leading mark
is `refstr_eq`'s `is_html` term: verdict "not needed" with that reason, `@see`
on `html-string.ts`. `agstrdup_html`, `agstrbind_html`, `aghtmlstr`: ported
(`markHtml`, `isHtmlValue`). `agstrbind`, `agstrdup`: a marked string keeps its
mark when copied (`AttrMap.getRaw`, T2). scan.l: every rule (lines 115-148) and
function (151-312), as listed.

## Follow-ups (queue rules, "Questions and new work")

1. `lib/cgraph/io.c:ioread` (and `memiofread`): a NUL byte ends the line
   (z01, z02). Look for an io.c audit ticket, then an open issue, else
   `gh issue create --label follow-up`, `C: lib/cgraph/io.c:ioread` first line.
2. #342 for string input: `gh issue create --label needs-ruling` (no area labels exist)
   naming n01, n04, n05 and AD-6's two options; link it on #342.
3. Any difference left in a probe with another cause (survey.md's last column).
4. On #404 and each child: a comment with what this mission resolved.

## Gate 5

`uptime` first (above 12, wait).

```
H=plans/issue-404-scan-refstr-audit/harness
npm run build:js && cp dist/index.js $TMPDIR/p404-head.mjs
BD_FORMATS=svg,xdot,json,plain,cmapx,dot \
  npx tsx test/tools/bytediff.ts $TMPDIR/p404-base.mjs $TMPDIR/p404-head.mjs \
  ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $H/results/smoke.json
```

## Gate 6

Chosen by code path: every probe (byte input, and again with `MODE=string`),
the html probes of the neighbouring missions, and the corpus ids that reach a
changed branch (`harness/reach-base.tsv`, recomputed on the head).

```
B=$TMPDIR/p404-base.mjs; D=$TMPDIR/p404-head.mjs
npx tsx $H/compare.mjs $B $D $H/probes/*.gv > $H/results/probes-head.tsv
MODE=string FMTS=plain,dot npx tsx $H/compare.mjs $B $D $H/probes/[bnh]*.gv \
  > $H/results/probes-string-head.tsv
FMTS=dot,json,plain npx tsx $H/compare.mjs $B $D \
  plans/issue-321-cgraph-names-audit/harness/probes/dot-*html*.gv \
  plans/issue-320-agwrite-attr-audit/harness/probes/*.gv \
  > $H/results/neighbours-head.tsv
node $H/reach.mjs $D > $H/results/reach-head.tsv
```

Then run `test/tools/bytediff.ts` over the reach ids (both lists, one id per line) on the
base and head bundles in every format it lists. A row that differs on the head
and not on the base, or grew, is read before it is called a regression.

Time `parse` + `render(svg)` of `2108` and `1718` on both bundles, three runs
each, median; journal it (decisions.md, Readiness: stop above +5%).

## Squash

`git tag issue-404/pre-squash`; `git reset --soft <base>`; one commit with the
README's message.

## Reports

- `plans/decision-journal.md`: one row (mechanisms per child, gates, counts).
- `.agent-notes/issue-404.md`: anything novel (the three lexers; `AttrMap`'s
  contract; the `fgets` NUL truncation).
- Final report: resolved children, unresolved parts with reasons (#342 string
  input), follow-ups filed, accepted-row and toward-native changes if any.
