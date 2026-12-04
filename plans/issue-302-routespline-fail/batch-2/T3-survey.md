# T3: gate 5 (smoke bytediff) and gate 6 (targeted survey)

## Task

1. **Gate 5.** Build the base bundle in a temporary worktree under `$TMPDIR`
   at `<base>`: symlink `node_modules`, run `npm run parser:regen` (the
   generated `src/parser/dot.js` is gitignored, so a fresh worktree lacks it),
   then `npm run build:js`. Build the head bundle the same way, and copy each
   `dist/index.js` to `$TMPDIR` as `.mjs`. Run
   `npx tsx test/tools/bytediff.ts <base>.mjs <head>.mjs <smoke-ids> <out>.json`
   with `~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt` (read-only).
   Every changed output must equal native, or it is stop 4. The queue rules'
   accepted-row and toward-native exceptions apply. Remove the worktree.
2. **Gate 6, the reach set.** The change reaches an input when (i)
   `reallyRoute` sees `maxi < 0`, or (ii) one of the two neato `routeSpline`
   catches fires (AD-4). Planning's base scan
   ([../harness/planning.md](../harness/planning.md#reach)) covered the
   applicable manifest ids on `dot`, `neato`, `fdp`, `sfdp`, `circo` and
   `twopi`, skipping 14 ids whose native time exceeds 3 s. Re-run it on the
   head with `../harness/probe/reach-worker.mjs`, using a scratch bundle built
   from a tree carrying the counters in `../harness/probe/reach-instrument.md`
   (never commit them). Reach on the head must equal planning's set. A newly
   reached id is stop 5.
3. **Gate 6, the comparison.** For each reached id, on each engine it reaches
   (planning: `2746` on `dot` only), compare base and head with native carried
   16.1.2 on svg, xdot, `-Tdot`, plain, json and cmapx, using the corpus
   walkers' comparators. Copy
   `plans/issue-301-conc-slope-fallback/harness/classify.mjs` into
   `../harness/` and point it at the id list (it has `CLASSIFY_PORT_REPO` for
   the base worktree). Native render skips (`2746`) have no document. Compare
   stderr and exit status there, and record the port's document as "renders
   (#299 ruling)". Run `oraclePreflight` first. Check `uptime`; above 12, wait.
4. Write `../harness/survey.md`: id, engine, format, base verdict, head
   verdict, native diff-line counts, stderr equal (y/n). A format conformant
   on base and not on head is stop 4. A row already diverged on base must not
   grow.

## Write-set

This plan's `harness/` and `decision-journal.md`; scratch under `$TMPDIR`.

## Read-set

[../harness/planning.md](../harness/planning.md);
`plans/issue-301-conc-slope-fallback/batch-2/T3-survey.md` (the worktree
recipe); `test/tools/bytediff.ts` header.

## Acceptance criteria

- Given the smoke list, when bytediff runs on base and head, then every changed
  output equals native (or meets a queue-rule exception, listed).
- Given the head reach scan, when compared with planning's, then the sets are
  equal.
- Given `2746` on `dot`, when the head renders it, then stderr equals native's
  and the port returns a document. Base threw.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (no tracked file outside `harness/`).
