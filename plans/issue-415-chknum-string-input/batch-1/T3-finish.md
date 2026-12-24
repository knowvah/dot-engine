<!-- SPDX-License-Identifier: EPL-2.0 -->

# T3: gates, survey, journals, squash

## Task

1. Gates 1 to 4 from the [README](../README.md#quality-gates).
2. Gates 5 and 6 below.
3. `plans/decision-journal.md`: one row (mechanism, change, evidence, gates).
   `.agent-notes/issue-415.md` only for something novel; else say so in the
   journal.
4. Comment on #415: the result, the probe table's outcome, that n02 stays
   different because the caller's decode drops the byte (AD-3), and that n04
   needed no separate ruling (AD-1). Do not close it.
5. Mark the batch done in the README, add a Summary, and squash as it says.

## Gate 5

```
npm run build:js && cp dist/index.js $TMPDIR/p415-head.mjs
npx tsx test/tools/bytediff.ts $TMPDIR/p415-base.mjs $TMPDIR/p415-head.mjs \
  ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt \
  $TMPDIR/p415-smoke.json
```

Pass: 0 diffs. Copy the summary JSON to `harness/smoke.json`.

## Gate 6

The change is reached only by a NUMBER directly followed by a non-ASCII
character, so the ids are chosen by that code path: `reach.mjs` reads every
manifest input. Planning found 6 candidates and no such warning in any of them,
so the survey is the probes.

```
H=plans/issue-404-scan-refstr-audit/harness
M=plans/issue-415-chknum-string-input/harness
B=$TMPDIR/p415-base.mjs; D=$TMPDIR/p415-head.mjs
node $M/reach.mjs $D > $M/reach.tsv
MODE=string FMTS=plain,dot npx tsx $H/compare.mjs $B $D \
  $H/probes/*.gv $M/probes/*.gv > $M/probes-string.tsv
FMTS=plain,dot npx tsx $H/compare.mjs $B $D \
  $H/probes/*.gv $M/probes/*.gv > $M/probes-bytes.tsv
```

The two compare runs are independent and may run at the same time.

## Write-set

`plans/decision-journal.md`, `.agent-notes/issue-415.md`, this brief directory.

## Read-set

[README](../README.md), [decisions.md](../decisions.md), and #404's
`harness/compare.mjs` header comment.

## Acceptance criteria

- Given `reach.mjs` on the head, then every `non-ascii` count is 0.
- Given `probes-string.tsv`, then the head column is `out=EQ err=EQ` on every
  row but n02 (AD-3), z01 and z02 (NUL bytes, #337), and those three have the
  same status on the base.
- Given `probes-bytes.tsv`, then base and head columns are equal on every row,
  and only z01 and z02 differ from native.
- Given the squash, then `git diff issue-415/pre-squash HEAD` is empty and
  `git log --oneline <base>..` shows one commit with `Refs: #415`.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (the tag keeps the per-task history).
