#!/usr/bin/env bash
# SPDX-License-Identifier: EPL-2.0
# Gate 6 for issue #201: the corpus rows whose native output holds a
# non-finite token (osage 1221, 1332, 2721; sfdp 2556), compared with the
# base comparators and the head ones on the same port/native pair. The base
# comparators are read from git into $TMPDIR; src/ is the same on both.
# Carried 16.1.2 oracle (test/corpus/oracle-paths.mjs), after oraclePreflight.
# Run from the repo root:
#   bash plans/issue-201-comparator-nonfinite/harness/survey.sh <base-sha>
set -euo pipefail
BASE=${1:?base sha}
ROOT=$(pwd)
H=$ROOT/plans/issue-201-comparator-nonfinite/harness
DOT=${DOT_BIN:-$HOME/git/sseely/graphviz-carried-1612/build/cmd/dot/dot}
GVBINDIR=${GVBINDIR:-/tmp/ghl1612-carried-all}
T=${CORPUS_ROOT:-$HOME/git/graphviz-16.1.2/tests}
W=${TMPDIR:-/tmp}/issue-201-survey
rm -rf "$W" && mkdir -p "$W/base/test/golden" "$W/out"
git archive "$BASE" test/golden | tar -x -C "$W/base"
ln -s "$ROOT/src" "$W/base/src"
ln -s "$ROOT/node_modules" "$W/base/node_modules"
cp "$ROOT/package.json" "$W/base/package.json"
for row in osage:1221 osage:1332 osage:2721 sfdp:2556; do
  e=${row%%:*}; id=${row##*:}
  for fmt in svg xdot json; do
    GVBINDIR=$GVBINDIR "$DOT" -K"$e" -T$fmt "$T/$id.dot" \
      > "$W/out/$id.$e.native.$fmt" 2> "$W/out/$id.$e.native.$fmt.err" \
      || echo "native exit $? on $e $id $fmt" >&2
  done
  npx tsx test/corpus/render-one.ts "$T/$id.dot" "$e" > "$W/out/$id.$e.port.svg" 2> "$W/out/$id.$e.port.svg.err"
  npx tsx test/corpus/render-one-xdot.ts "$T/$id.dot" "$e" > "$W/out/$id.$e.port.xdot" 2> "$W/out/$id.$e.port.xdot.err"
  npx tsx test/corpus/render-one-json.ts "$T/$id.dot" "$e" > "$W/out/$id.$e.port.json" 2> "$W/out/$id.$e.port.json.err"
done
npx tsx "$H/survey.mts" "$W"
