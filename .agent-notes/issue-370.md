# Issue #370: the correctly rounded atan2 model in conc_slope

## Observation: the slope's last bit reaches no printed output on the corpus
- **Context**: gates 5 and 6 of #370 (base f117023d, head with `concSlope` on `libmAtan2`).
- **Finding**: smoke 1960/1960 jobs identical, the 22 `concentrate` ids on dot 110/110
  identical, and #378's concentrate fuzz (1400 graphs) `CHANGED: 0`, although the slope moves by
  one ulp on `2559` and on #301's smode probe. The slope feeds the merge point's direction in
  `beginpath`/`endpath`; one ulp there is far below the two-decimal output formats.
- **Impact**: a `conc_slope` libm miss is visible only to a probe on the value itself (the
  lldb probe in `plans/issue-301-conc-slope-fallback/harness/probe/`), not to a bytediff.
- **Confidence**: High

## Observation: carried 16.1.3's conc_slope returns equal 16.1.2's on the pinned inputs
- **Context**: re-running the lldb probe on `~/git/sseely/graphviz-carried-1613/build/cmd/dot/dot`.
- **Finding**: smode `-1.7532188303456131, -1.7806691510243731 ×2`; `2764`, `2764_1`
  `-1.2256343628802466 ×3`, the 16.1.2 values bit for bit. The probe's return offset still
  fits the 16.1.3 build (no `ERROR:` line).
- **Impact**: the probe is reusable on 16.1.3 without changes.
- **Confidence**: High

## Observation: guide/build-a-graph.md is stale in every locale on the queue branch
- **Context**: gate 4's `docs:i18n-status` check (`stale pages: 0`).
- **Finding**: 4dc9d5c7 (#264) added English prose to `docs-site/guide/build-a-graph.md` and
  copied only the code fence into the 23 locale pages; their `sourceHash` is the old one, so
  the status reports one stale page per locale. Filed as #405.
- **Impact**: a mission whose gate says `stale pages: 0` meets this until #405 lands; check
  that the stale page is not its own before treating it as a red gate.
- **Confidence**: High
