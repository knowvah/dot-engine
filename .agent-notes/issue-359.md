<!-- SPDX-License-Identifier: EPL-2.0 -->

# Issue #359: summed edge weights

## Observation: only `basic_merge` saturates; the other `ED_weight` sums wrap

- **Context**: porting 16.1.3's `sadd_saturate` in `lib/dotgen/fastgr.c:basic_merge`.
- **Finding**: `merge_chain` (`class2.c`), `dot_init_edge`'s `*= 100` for a shared `group`
  (`dotinit.c`), newrank's `merge` (`rank.c`) and class1's `CL_BACK * weight` (`class1.c`) are
  plain `int` arithmetic, and the release oracle wraps. A sum that wraps to a negative weight
  makes native crash (SIGSEGV). One that wraps back to a positive weight draws.
- **Impact**: do not saturate them in the port; C does not. The port keeps doubles and throws
  its 32-bit limit error. The choice is open on #397, with two lines on #333.
- **Confidence**: High (carried 16.1.3; `plans/issue-359-merge-saturate/harness/`). For
  `class1.c`, one probe.

## Observation: an endless test run was the defect, not the machine

<!-- Code review: the "load above 300" figure is session-specific and will not
reproduce. Revisit if this note is reused as guidance; keep only the CPU-time
advice. -->
- **Context**: the first failing tests, on a machine with a load above 300.
- **Finding**: on the base, `mergeOneway(e, rep)` with `rep.to_virt === e` built a `to_virt`
  cycle, and `basicMerge` walked it forever. vitest's timeout cannot stop a synchronous loop,
  so the run printed nothing at all.
- **Impact**: when a vitest run is silent, look at the worker's CPU time before blaming load.
- **Confidence**: High.

## Observation: corpus `2750` is no test of the saturation

- **Context**: choosing the tests.
- **Finding**: 16.1.3 exits 1 on `2750.dot` with `overflow when computing edge weight sum`. The
  port throws for the same cause with and without the saturated sum.
- **Impact**: admit it (#357) as an input native fails on.
- **Confidence**: High.
