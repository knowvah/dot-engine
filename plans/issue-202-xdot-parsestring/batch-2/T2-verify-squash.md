# T2: verify, journal, squash

## Task

1. Run gates 1-4 from the [README](../README.md#quality-gates-in-order-record-each-in-the-journal)
   and journal each one.
2. [Gate 5](#gate-5), then [gate 6](#gate-6). Journal both.
3. Tick the status boxes in the README and the batch overviews.
4. Add the project-journal row to `plans/decision-journal.md` and write
   `.agent-notes/issue-202.md`. Novel items: the libxdot harness technique (a
   tiny C program linking the carried `libxdot.dylib` as a parse oracle when
   `dot` cannot reach a path), and the native segfault on `T` in
   `_background`.
5. The native segfault: render `harness/probes` input
   `digraph G { _background="F 14 5 -Times c 7 -#000000 T 10 10 0 20 1 -a"; a }`
   with the head port. Then route it per the queue rules' "New defects": a
   checklist line on #319 (emit.c audit) naming `lib/common/emit.c:emit_background`
   (inlined into `emit_graph`), the native crash, and what the port does. Do
   not fix it in this mission.
6. Comment on #202 with the result (both mechanisms, survey counts, and the
   squashed sha).
7. Squash per the README's "Finish" step.

## Gate 5

`src/` changes, so build both bundles. Build the head with
`npx esbuild src/index.ts --bundle --format=esm --outfile=$TMPDIR/c202-head.mjs`.
Build the base the same way from an export of `<base>`:
`git archive <base> | tar -x -C $TMPDIR/c202-base-src`, then copy
`src/parser/dot.js` from the working tree (generated and untracked; the
grammar is unchanged), and run esbuild there to `$TMPDIR/c202-base.mjs`.
Planning built `$TMPDIR/c202-base.mjs` from the clean `b76a8828` tree. Rebuild
it if the base moved.
Then run
`npx tsx test/tools/bytediff.ts $TMPDIR/c202-base.mjs $TMPDIR/c202-head.mjs ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $TMPDIR/c202-bytediff.json`.
Expected: every job identical, because writer-emitted strings are `<n> -<text>`
with n inside int range. Any diff is stop 3.

## Gate 6

The checks and their expected values are in [../harness/survey.md](../harness/survey.md).
How the ids were chosen: the change reaches only xdot strings, which exist on
three paths (`_background` via `init-xdot.ts`, `-Tjson` via `render/json.ts`,
and `getDrawOps` via `render/xdot-public.ts`). No corpus input carries a
hand-written `_background` or draw attribute (grep of the 16.1.2 `tests/`
tree). Execution found five inputs outside that tree that do,
`test/golden/inputs/draw-replay-*.dot`; they are survey row 4. So the survey is the probes, plus a json bytediff over corpus ids whose
labels hold `-`, `\` or non-ASCII bytes. Those are the strings whose
re-parse could move.

## Write-set

`plans/issue-202-xdot-parsestring/decision-journal.md`, this brief's
`README.md` and batch overviews (status boxes and the Summary section),
`plans/decision-journal.md`, `.agent-notes/issue-202.md`.

## Acceptance criteria

- Given gates 1-4, then each exits 0 and the journal records it.
- Given gate 5, then the bytediff reports every job identical.
- Given gate 6, then each row matches [survey.md](../harness/survey.md).
- Given `git log --oneline <base>..HEAD`, then it is exactly one commit with
  the README's subject and `Refs: #202`, and the tag `issue-202/pre-squash`
  is on the pre-squash tip.

## Observability requirements

N/A: no new observable operations.

## Rollback notes

Reversible: revert the squashed commit. The tag keeps per-task history.
