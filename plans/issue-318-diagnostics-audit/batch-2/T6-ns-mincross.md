# T6: common/ns.c and dotgen/mincross.c diagnostics (#318 checklist)

## Context

| C (16.1.2) | Text | Port | Probe / corpus |
|---|---|---|---|
| `ns.c:init_rank` :169 + :172 (`agerr(AGPREV, "\t%s %d\n", agnameof(v), ND_priority(v))` per node with priority ≠ 0, in `GD_nlist` order) | `trouble in init_rank` | `initRank` `src/layout/dot/ns.ts:55-62` (no `ctr` count, no message) | corpus `2745` (3 list lines), `1213-1`, `1213-2`, `1328`, `1939`, `2471` (dot reach scan); `plans/issue-323-routespl-audit/harness/probes/c278-2796-reduced.gv` (11 lines), `tests/2796.dot` (91) |
| `ns.c` :60 :71 :79 (`add_tree_edge`), :103 (`invalidate_path`), :806 (`update`) | invariant errors | `src/layout/dot/ns.ts` | none known; read each and port if the port has the branch, else journal |
| `mincross.c:install_in_rank` :1140 (`__LINE__` 1141), :1160 (1162), :1166 (1167), :1171 (1173) | `install_in_rank, line %d: …` | `installInRank` / `placeInRankSlot` `src/layout/dot/mincross-build.ts:208-226` (silent -1; checks in a different order: C tests order vs root `an` before the rank range) | `tests/2761.dot`, `2761_1.dot`, `1581` (line 1141; only observable once #235 lands for 2761: unit-test) |
| `mincross.c:dot_mincross` :343 | `removing empty cluster` | `removeEmptyClusters` `src/layout/dot/mincross.ts:317-324` (silent; runs after `initMincross`, C before) | corpus `1221` (1 line) |

Native virtual nodes print as `%<id>` through `agnameof` (the #318 comment:
"virtual nodes print as `%0`"; 2761: `_cc_0 %0 rank 2`). Find what the port's
virtual nodes give for `agNameOf` and match native's text; journal the
mechanism if it needs a port change.

## Task

1. `initRank`: count popped nodes (`ctr`), compare with `ctx`'s node count
   (C's `N_nodes`), print the error and the AGPREV list with
   `agerr('prev', …)` (tab-indented, as C). C's `init_rank` returns void:
   control flow unchanged.
2. Read the five invariant sites; port each whose branch exists in the port.
3. `installInRank`: C's four checks in C's order with C's text and literal
   `__LINE__` values (AD-7); the port-only `!rank` guard stays only if a
   caller can reach it (journal).
4. `removeEmptyClusters`: one `removing empty cluster` per removed cluster.
   If the port's set differs from C's on `1221` (the port runs it after
   `initMincross`), journal the counts; stderr must equal native on `1221`.
5. Add the mincross line numbers to `.agent-notes/issue-323.md`'s
   `__LINE__` observation.

## Write-set

`src/layout/dot/ns.ts`, `src/layout/dot/mincross-build.ts`,
`src/layout/dot/mincross.ts`, their tests, new sibling helpers,
`.agent-notes/issue-323.md`.

## Read-set

`ns.c:50-110,150-180,790-810`, `mincross.c:330-350,1130-1178`,
`src/layout/dot/ns.ts:1-120`, `mincross-build.ts:195-230`,
`mincross.ts:295-335`.

## Acceptance criteria

- Given corpus `2745` under dot, then stderr equals native's (error + three
  tab lines); stdout equals the base's.
- Given the `c278-2796-reduced` probe, then the 11 list lines equal native's
  (`plans/issue-323-routespl-audit/harness/native/c278-2796-reduced.err`).
- Given a rank with `an = 0` (unit), when `installInRank` runs, then it
  prints `install_in_rank, line 1141: …` with native's field order and
  returns -1.
- Given corpus `1221` under dot, then stderr contains exactly native's
  `removing empty cluster` lines.

## Observability / rollback

N/A — stderr text. Reversible.
