#!/usr/bin/env bash
# SPDX-License-Identifier: EPL-2.0
# Native refs for issue #201: osage svg and xdot on corpus 1221, whose cluster
# bb is inf,inf,nan,nan. Native svg writes the frame as
#   points="inf,-inf inf,nan nan,nan nan,-inf inf,-inf"
# and native xdot as _draw_="... p 4 inf inf inf nan nan nan nan inf ".
# The comparator tests mutate these files. Carried 16.1.2 oracle (ADR-0004,
# test/corpus/oracle-paths.mjs), plugin dir with neato_layout, after
# oraclePreflight on it. Run from the repo root:
#   bash plans/issue-201-comparator-nonfinite/harness/regen.sh
set -euo pipefail
DOT=${DOT_BIN:-$HOME/git/sseely/graphviz-carried-1612/build/cmd/dot/dot}
GVBINDIR=${GVBINDIR:-/tmp/ghl1612-carried-all}
T=${CORPUS_ROOT:-$HOME/git/graphviz-16.1.2/tests}
H=$(cd "$(dirname "$0")" && pwd)
"$DOT" -V 2>&1 | grep -q '16\.1\.2' || { echo "oracle is not 16.1.2" >&2; exit 1; }
mkdir -p "$H/out"
for fmt in svg xdot; do
  GVBINDIR=$GVBINDIR "$DOT" -Kosage -T$fmt "$T/1221.dot" > "$H/out/1221.osage.$fmt"
done
grep -c 'inf\|nan' "$H/out"/1221.osage.*
