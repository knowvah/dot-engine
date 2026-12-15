<!-- SPDX-License-Identifier: EPL-2.0 -->

# Issue #365: `sortv` read with `%u`

## Observation: Darwin `sscanf` caps a numeric field at 512 characters; glibc does not
- **Context**: porting `sscanf(s, "%u", &v)` from `lib/pack/pack.c:putGraphs` as `src/common/scan-unsigned.ts:scanfUnsigned`.
- **Finding**: Darwin's `vfscanf` copies at most 512 characters of an integer field (its 513-byte `buf`, width `sizeof(buf) - 1`) before `strtoumax`. The sign and leading zeros count; leading white space does not. So `"0"*512 + "9"` reads 0 on macOS and 9 on glibc, and `"-" + "0"*510 + "12"` reads 4294967295 (field `-0…01`) on macOS. On every other measured input (wrap, saturation, sign, trailing junk) the two agree. Probe: `plans/issue-365-sortv-unsigned/harness/sscanf-u.c`.
- **Impact**: any further port of a C `sscanf` integer conversion should follow the macOS cap (the oracle is the macOS carried build), and a Linux-built oracle would disagree on fields over 512 characters. `src/xdot/parse.ts:parseUInt_` ports `strtoul`, not `sscanf`, so it has no cap and is correct as it is.
- **Confidence**: High (measured on both libcs, 2026-12-14).

## Observation: dot's components ignore a user `_cc_<n>` subgraph
- **Context**: checking whether dot reaches the new `sortv` read in `src/layout/dot/pack-components.ts:packComponentsClusterAware`.
- **Finding**: C's `cccomps` (`lib/pack/ccomps.c:470-471`) reuses a user's `_cc_<n>` subgraph through `agsubg(g, name, 1)`, with its attributes; the port's `cccompsWithClusters` builds a new subgraph, so a user `sortv` (or any other attribute) never reaches dot's components. twopi, sfdp and neato (`ccomps`, `pccomps`) do reuse it.
- **Impact**: dot's `sortv` read is unit-tested only until #349 is fixed; the symptom and probe are on #349 (comment 7721769206).
- **Confidence**: High (probe reproduces on the head).

## Observation: osage's `sortv` cannot wrap
- **Context**: the #365 review asked whether osage, which also fills `pinfo.vals`, needs the same unsigned read.
- **Finding**: C's osage reads `sortv` with `late_int(obj, attr, 0, 0)` (`lib/osage/osageinit.c:115,127`), and `late_int` clamps a value below its minimum to that minimum (`lib/common/utils.c:49-50`). So osage's values are in [0, INT_MAX] before the `packval_t` cast and never wrap; the port's `lateInt(..., 0, 0)` gives the same.
- **Impact**: only pack's `sscanf("%u")` read (`putGraphs`, and dot's copy) produces wrapped values; a review that flags osage for #365 is mistaken.
- **Confidence**: High (C source read, 2026-12-14).
