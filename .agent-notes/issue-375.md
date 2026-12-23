# issue-375 mission (mincross `reorder` speed): observations (2026-12-12)

## Observation: the fork's `reorder_chain` can leave a rank valid that the bubble sort invalidates
- **Context**: porting knowvah/graphviz!3 (`ef7eb456d:lib/dotgen/mincross.c`) and comparing it with the
  old sort on generated ranks.
- **Finding**: the old sort sets `valid = false` when any pass exchanged a pair. `reorder_chain` sets it
  only when a node ended somewhere else. With `reverse`, the closing rotation can bring every run of equal
  medians back to its first order (two tied nodes alone on a rank exchange twice), so the C leaves that
  rank valid. Orders never differ. The port invalidates on any exchange, in
  `src/layout/dot/mincross-reorder.ts:reorderChain` (decision AD-2 of the mission).
- **Impact**: when the fork's MR is compared with the port again, this one line differs on purpose. It only
  costs recounts in `ncross`; an unchanged order has an unchanged crossing count.
- **Confidence**: High (`plans/issue-375-mincross-reorder-speed/harness/valid-flag-probe.ts`, which runs
  on the base `de388a82` only, as its header says; the tests
  `mincross-reorder.test.ts` and `mincross-reorder-equiv.test.ts`)

## Observation: the port is ahead of the oracle in speed here, not in output
- **Context**: the carried 16.1.3 oracle has neither graphviz!5213 nor knowvah/graphviz!3.
- **Finding**: port-to-native time ratios in `test/corpus/PERF.md` were measured before this change, so they
  are stale for graphs that spend their time in mincross, and a new bench compares a port with the change
  against a native build without it.
- **Impact**: regenerate `PERF.md` before quoting a ratio, and name the missing native change next to it.
- **Confidence**: High

## Observation: under load, compare instructions retired, not wall time
- **Context**: before/after timings while other sessions held the load between 15 and 244 on 12 cores.
- **Finding**: wall times of the same bundle and id differed by up to 2x between rounds and contradicted
  each other. Instructions retired (`/usr/bin/time -l`) differed by under 3% on four of the five ids, and
  by 6% at most. `node` on the PATH is the volta shim, whose counts cover only the shim: call the real
  binary (`volta which node`).
- **Impact**: run base and head at the same time and read the instruction counts, or clock only the changed
  function in a copy of the bundle.
- **Confidence**: High (`plans/issue-375-mincross-reorder-speed/decision-journal.md`, "Timings")
