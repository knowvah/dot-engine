<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 3: the layout engines

Sequential and inline. A change here can move a whole layout, so compare with native
after each port file, not only at the end of the task. Run gates 1-4 after T10.

| ID | Description | Rows | Agent | Depends On | Done |
|---|---|---|---|---|---|
| [T7](T7-dot-ortho-pathplan.md) | dot, ortho, pathplan | 118 | inline | T6 | [x] |
| [T8](T8-neato-adjust-splines.md) | normalize (#213), overlap, neato splines | 104 | inline | T7 | [x] |
| [T9](T9-solvers-sfdp.md) | neato solvers, sfdp, sparse | 161 | inline | T8 | [x] |
| [T10](T10-other-engines.md) | circo, fdp, pack, patchwork, twopi | 81 | inline | T9 | [x] |

If the session runs short, finish the task in hand, commit, and note the next ledger
row in the journal: each ledger file records its own progress.
