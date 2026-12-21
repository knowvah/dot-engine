<!-- SPDX-License-Identifier: EPL-2.0 -->
# adopt-merged-upstream-fixes: carrying patches 0007 to 0019

## Observation: a Homebrew upgrade breaks an incremental oracle rebuild
- **Context**: rebuilding the live carried oracle after adding patches.
- **Finding**: the old `CMakeCache.txt` kept librsvg's versioned Cellar path, so the build stopped at `'librsvg/rsvg.h' file not found` and left new libraries beside an old `dot`. `build-carried-oracle.sh` now configures with `cmake --fresh`.
- **Impact**: after a failed rebuild, do not run a walk: the oracle is half updated.
- **Confidence**: High

## Observation: one patch ends native fdp's crashes on 2239 and 2620
- **Context**: attributing the only two ids whose native result changed.
- **Finding**: built just before patch 0011 (`99a05b77f`, upstream `e1cdadf8f`), native fdp died in 24 of 25 runs on `2239` and 8 of 25 on `2620`; just after it, 0 of 25 on both. `2620` still varies from run to run.
- **Impact**: the failure records under `~/.cache/dot-engine/oracle/cwd-corpus-root/{failures,draws}/16.1.3/fdp` are keyed by release only. Move an id's records aside before re-walking it.
- **Confidence**: High

## Observation: the hier crash with len=0.001 depends on the build, not on a patch
- **Context**: checking whether patch 0010 explains the part-10 item `mode=hier dim=3 len=0.001`.
- **Finding**: six probes (19 and 27 nodes; chain, tree, random). Pristine 16.1.3 died in 39 of 150 runs and a scratch build of all 19 patches in 46 of 150; the live carried build, from the same source, in 0 of 288.
- **Impact**: a clean run of one build does not show the corruption is fixed. The site is still not proven.
- **Confidence**: High for the counts

## Observation: attribution needs an instrumented copy of the carried build
- **Context**: attributing fdp `2239`.
- **Finding**: the env-gated dump is commit `44d0d0b84` in `~/git/graphviz` (`git diff 44d0d0b84^ 44d0d0b84`). It applies cleanly on top of the 19 patches, and with the dump off three fdp renders are byte-identical to the carried build's.
- **Impact**: `attribution-fdp.json`'s `oracleSha1` is that copy's, not the live binary's.
- **Confidence**: High
