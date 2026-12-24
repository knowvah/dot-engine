<!-- SPDX-License-Identifier: EPL-2.0 -->

# Notes: issue #332 (audit of fdpgen layout.c, comp.c, xlayout.c)

## Observation: a derived fdp node has an AGSEQ and an ND_id, and they differ
- **Context**: #224, #211 and corpus 2760, 2768*, 2769*.
- **Finding**: `mkDeriveNode` calls `agnode(dg, name, 1)`, which returns the
  existing node on a repeated name. AGSEQ (iteration and edge order), ND_clust
  and ND_pinned stay; ND_id is reassigned, ND_alg and ND_pos are new. The port
  holds AGSEQ in `Node.id` and ND_id in `info.id`.
- **Impact**: use `info.id` where the C reads ND_id (marks, edge direction, port
  fans) and `Node.id` for cgraph order. This replaces the first two notes in
  `issue-362.md`.
- **Confidence**: High

## Observation: two native memory errors on repeated cluster names
- **Context**: probing the same reuse on the carried 16.1.3 build.
- **Finding**: (1) an edge out of the first of two sibling clusters of one name
  segfaults: DNODE of its tail is a node of the enclosing derived graph. (2) 70
  clusters of one name segfault: ND_id passes `agnnodes`, the size of
  `findCComp`'s bitarray (read of the code; the crash was seen, not traced).
- **Impact**: such inputs have no native layout to compare with.
- **Confidence**: High for (1), Medium for (2)

## Observation: the built oracle can lack carried patches
- **Context**: `overlap=false` on three nodes differed by 5 inches.
- **Finding**: on 2026-12-24 the carried binary dated from 2026-12-21 and lacked
  patches 0025 and 0026. A scratch plugin with a patched `overlap.c` equals the
  port.
- **Impact**: before diagnosing a prism difference, compare the date of the
  binary with `git log test/corpus/oracle-patches`.
- **Confidence**: High

## Observation: graphs-mode's fdp drift is not in x_layout
- **Context**: #212.
- **Finding**: after `x_layout` all 213 positions equal native bit for bit; the
  0.002 in difference starts in `removeOverlapAs` (prism). Which part of prism
  was not traced; A18 is the likely cause.
- **Confidence**: High (location), Low (cause)
