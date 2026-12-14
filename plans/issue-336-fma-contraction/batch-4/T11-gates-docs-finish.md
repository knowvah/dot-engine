<!-- SPDX-License-Identifier: EPL-2.0 -->

# T11: gates, docs and the squash

## Write-set

| File | Change |
|---|---|
| `docs/known-divergences.md` | section A8 only (and any sentence the mission made false) |
| `docs-site/<locale>/divergences.md` (23) | the same change, translated; `sourceHash` refreshed |
| `harness/results/` | gate 5 report, gate 6 output |
| `plans/decision-journal.md` | one row |
| `.agent-notes/issue-336.md` | new: how to regenerate the site list, AD-2's reductions, anything novel |
| this brief | checkboxes, journal |

## Steps

1. `node plans/issue-336-fma-contraction/harness/check-ledger.mjs` (no argument) exits 0. Journal the totals per
   disposition. Every `no-port` row has its reason.
2. Gates 1 to 4 in order.
3. **Gate 5.** Base and head bundles with `npm run build:js` (copy `dist/index.js`):
   `npx tsx test/tools/bytediff.ts <base>.mjs <head>.mjs ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt <out>.json`.
   Every changed output equals native, or falls under one of queue rule 5's two
   exceptions. List those rows under "accepted-row changes" or "toward-native
   changes", with diff-line counts for base and head.
4. **Gate 6.** `compare.mjs base head probe-jobs.txt corpus-jobs.txt`. The change
   reaches every render, so the sample is chosen by what the sites serve: up to six
   applicable inputs for each of 17 attribute families (gradients, taper, ortho,
   overlap, port labels, xlabels, shapes, records, rounded, samehead, concentrate,
   pack, page, arrowheads, pen width, html, polylines), plus probes for what the
   corpus lacks. Pass: `lost=0` on every job, `head <= base`, probes `head=0`. The
   maintainer's full survey covers the rest; say so in the report.
5. Repeat T2's timings, base and head interleaved.
6. **Docs.** A8 says the `poly_init` contraction is not emulated because that would
   be "chasing a compiled artifact", and calls `ccw` the exception. State instead
   that every contracted site the port reaches is modelled (#336), through
   `src/common/fma.ts`, and keep the history. Follow
   `plans/issue-209-fdp-libm-atan2/batch-2/T3-ledger-and-finish.md` for the locale
   pages: `npm run docs:i18n-hashes`, then `npm run docs:i18n-status` prints
   `stale pages: 0`. Run gate 4 again.
7. File what was found outside the mission, by the queue rules (C file and function
   first, audit ticket before a new issue). File the AD-5 rows, if any, as one
   `needs-ruling` issue.
8. Journals, notes, then the squash: `git tag issue-336/pre-squash`,
   `git reset --soft <base>`, one commit:

   ```
   fix(arithmetic): model the oracle's fused multiply-adds

   clang contracts a * b + c within one C expression into one fmadd; the
   port rounded twice at most of those places, so coordinates could
   differ from native in the last bit. The contracted sites are listed
   from the oracle's own IR, and each one the port has is now fused.

   fma is exact: it misrounded ties and tiny values, dropped the sign of
   zero and gave NaN near the top of the range. One fmin/fmax helper
   follows arm64 on NaN and signed zero.

   Wedged fills had half of native's Bezier pieces and were mirrored in
   xdot; both now equal native.

   Refs: #336, #213, #236, #329
   ```

   Drop a sentence that did not happen. Subject at most 72 characters, lines at most
   80, no attribution lines (queue rule).

## Acceptance criteria

- Given the head, when gates 1-6 run, then each passes and its result is journaled.
- Given `npm run docs:i18n-status`, then `stale pages: 0`.
- Given `git log --oneline <base>..` after the squash, then exactly one commit, and
  `issue-336/pre-squash` holds the per-task history.

**Observability:** N/A. **Rollback:** Reversible.
