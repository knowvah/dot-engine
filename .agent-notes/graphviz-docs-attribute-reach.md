<!-- SPDX-License-Identifier: EPL-2.0 -->
## Observation: fdp ignores most overlap settings
- **Context**: Comparing the docs catalog with graphviz.org (#474).
- **Finding**: fdp removes overlaps on a derived graph. `lib/fdpgen/layout.c:390-392`
  copies only `overlap`, `sep` and `K` to it, so `overlap_scaling`,
  `overlap_shrink`, `voro_margin`, `normalize` and `scale` do nothing in fdp.
  graphviz.org says that some of them do. dot-engine matches native.
- **Impact**: Do not report this as a port bug, and do not use fdp in a sample
  for these attributes.
- **Confidence**: High

## Observation: an additive sep has a ceiling in edge routing
- **Context**: Checking which engines `sep` and `esep` reach.
- **Finding**: Without `esep`, routing takes its margin from `sep`, but
  `parseFactor` (`lib/neatogen/adjust.c:1008`) caps an additive value at 3.2
  points. `sep="+40"` routes like the default; `sep=1` and `esep="+16"` do not.
- **Impact**: A sample that shows edges keeping away from nodes needs `esep`.
- **Confidence**: High
