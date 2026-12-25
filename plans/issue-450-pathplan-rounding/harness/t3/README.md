<!-- SPDX-License-Identifier: EPL-2.0 -->

# Fail one call of native `Pshortestpath`

[pshortestpath-fail-inject.patch](pshortestpath-fail-inject.patch) makes the call
whose number is in `M450_FAIL_PSHORTESTPATH` return -1. The port's side is
`test/helpers/fault-injection.ts`. Build a patched copy, and load it into the
carried oracle (macOS arm64; the flags are the oracle's own):

```sh
R=$PWD; S=~/git/sseely/graphviz-carried-1613; W=$(mktemp -d)
mkdir $W/lib && cp -R $S/lib/pathplan $W/lib/
patch -d $W -p1 < $R/plans/issue-450-pathplan-rounding/harness/t3/pshortestpath-fail-inject.patch
cc -O3 -DNDEBUG -std=gnu17 -fPIC -DPATHPLAN_EXPORTS -Dpathplan_EXPORTS \
  -I$W/lib/pathplan -I$S/build -I$W/lib -I$S/lib \
  -dynamiclib -compatibility_version 4.0.0 -current_version 4.0.12 \
  -install_name @rpath/libpathplan.4.dylib -o $W/libpathplan.4.dylib \
  $W/lib/pathplan/*.c $S/build/lib/util/libutil.a
DYLD_LIBRARY_PATH=$W GVBINDIR=/tmp/ghl1613-carried-all M450_FAIL_PSHORTESTPATH=1 \
  $S/build/cmd/dot/dot -Kneato -Tsvg $S/tests/2168_1.dot
```

Without the variable the output is the oracle's.

| Test | Input | Call |
|---|---|---|
| `multispline.warn.test.ts`, site 1 | `DOT_2168_1` (`tests/2168_1.dot`) | 1 |
| `multispline.warn.test.ts`, site 3 | `PAIR` | 2, then 3 |
| `agnameof-static.test.ts`, "genroute: no control points" | the source in the test | 1 |
