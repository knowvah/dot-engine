#!/usr/bin/env bash
# SPDX-License-Identifier: EPL-2.0
# Native refs for layouts that stop before dot_position sets GD_bb. nodesep is so
# large that create_aux_edges reports `Edge length ... larger than maximum` and
# returns, so GD_bb stays 0,0,0,0 (replaces corpus 2825 and 1581 as the trigger,
# which no longer stop since graphviz!5195).
# 16.1.1 is the last version whose `dot` command still renders after a layout
# error (the render skip, #299); 16.1.3 writes nothing here. libgvc itself is
# unchanged in this, and the port follows libgvc. Run from the repo root.
set -uo pipefail
BUILD=${GRAPHVIZ_1611_BUILD:-$HOME/git/graphviz-16.1.1/build}
DOT=$BUILD/cmd/dot/dot
H=$(cd "$(dirname "$0")" && pwd)
"$DOT" -V 2>&1 | grep -q '16\.1\.1' || { echo "not graphviz 16.1.1" >&2; exit 1; }
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
PLUGINS=$WORK/plugins
OUT=$WORK/out # replaces $H/out only when every render is as expected
mkdir "$PLUGINS" "$OUT"
GRAPHVIZ_BUILD=$BUILD sh test/corpus/gen-headless-gvbindir.sh "$PLUGINS" || exit 1
for src in "$H"/*.gv; do
  name=$(basename "$src" .gv)
  for fmt in svg xdot json cmapx; do
    GVBINDIR=$PLUGINS "$DOT" -Kdot -T$fmt "$src" > "$OUT/$name.$fmt" 2> "$OUT/$name.$fmt.stderr"
    rc=$?
    [ "$rc" = 1 ] || { echo "$name.$fmt: expected exit 1, got $rc" >&2; exit 1; }
    [ -s "$OUT/$name.$fmt" ] || { echo "$name.$fmt: no output" >&2; exit 1; }
    grep -q 'larger than maximum' "$OUT/$name.$fmt.stderr" || { echo "$name.$fmt: no layout error" >&2; exit 1; }
  done
done
rm -rf "$H/out"
mv "$OUT" "$H/out"
ls -1 "$H/out"
