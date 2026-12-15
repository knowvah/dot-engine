<!-- SPDX-License-Identifier: EPL-2.0 -->

# T2: issue comments

**Agent:** inline. **Depends on:** T1.
**Commit:** none (GitHub comments only). Record each comment URL in the journal.

## Context

The planning probes found two things that live in `lib/fdpgen/layout.c` and are not
#362's to fix ([AD-2](../decisions.md#ad-2-the-name-collision-case-stays-with-224)). Under
the queue rules, a defect in a C file with an open `file-audit` ticket goes to that ticket
as a checklist line. #332 covers `layout.c`, and #224 is its child. Before posting, run
`gh issue view 224 --comments` and `gh issue view 332 --comments` so nothing is posted
twice.

## Steps

1. **#224** (`gh issue comment 224 -F <file>`), headed "From #362's planning (a mechanism
   lead, not yet a diagnosis)":
   - C's `mkDeriveNode` (`lib/fdpgen/layout.c:178`) calls `agnode(dg, name, 1)`, which
     returns the existing derived node when the name repeats. On reuse, `agbindrec` keeps
     its `Agnodeinfo_t`, `ND_clust` included, and only `ND_alg` and `ND_pos` are
     reallocated (`:181-183`). Then `ND_id(dn) = id++` (`:428`) gives it a new id. So in
     `r224.gv`, the real node `cluster_g` and the cluster `cluster_g` share one derived
     node.
   - The port's `mkDeriveNode` (`src/layout/fdp/derive.ts:67` (base `c19685d7`; `:74` on the head)) always builds a new
     `Node`, and `dg.nodes.set` replaces the map entry.
   - The experiment: find-or-create plus C's counter plus a fresh dndata did not reach
     native. r224 was unchanged; r224b moved but still differed on 8 of 8 plain lines. The
     missing piece is the split between node info and fdp data that keeps `ND_clust` on
     reuse.
   - Probes: `plans/issue-362-fdp-nd-id-order/harness/evidence/r224{,b}.gv` with
     `.native.plain` and `.port.plain`.
2. **#332** (`gh issue comment 332 -F <file>`), three checklist lines:
   - `portName`: ported as `portName` in `src/layout/fdp/derive.ts` with its `@see`,
     printing `ND_id` (#362).
   - `deriveGraph`: when a derived node name repeats, `agnode` reuse and the `ND_id`
     reassignment are not modelled. See the #224 comment.
   - `deriveGraph`: two sibling subgraphs that each hold a `cluster_a` make native fdp
     segfault: exit 139, `layout` → `agedge` → `installedge`, `deriveGraph` inlined into
     `layout`. The port throws `InternalError` `fdp getEdgeList: 1 edges vs deg 2`. Both
     print `Two clusters named cluster_a - the second will be ignored`. Probe:
     `plans/issue-362-fdp-nd-id-order/harness/evidence/dupclust.gv`.
3. **#362** comes in T3 (step 6), after the gates, so it can quote them.

## Acceptance criteria

- Given #224 and #332 after T2, when the maintainer reads them, then each finding has its
  C `file:line`, its port `file:line` and a probe path, and none is posted twice.
- Given the queue rules, then no new issue was opened for these findings.

## Observability

N/A.

## Rollback

Comments can be edited or deleted on GitHub.
