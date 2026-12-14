#!/usr/bin/env bash
# SPDX-License-Identifier: EPL-2.0
# Issue #321: build the C programs here against the carried 16.1.3 libraries
# (read only) in $TMPDIR and write their output to api-names.<fmt>.out,
# api-names.<fmt>.err, api-key-attr.out and dttree-shape.out. ORACLE gets the
# revision of the tree they were built from.
set -eu
cd "$(dirname "$0")" || exit 1
TREE=${GV_TREE:-$HOME/git/sseely/graphviz-carried-1613}
export GVBINDIR=${GVBINDIR:-/tmp/ghl1613-carried}
if [ ! -f "$GVBINDIR/config8" ]; then
  echo "$GVBINDIR/config8 is missing: run GVBINDIR=$GVBINDIR $TREE/build/cmd/dot/dot -c" >&2
  exit 2
fi
BIN=$(mktemp -d)
trap 'rm -rf "$BIN"' EXIT
# The installed layout, <graphviz/x.h>: only the public headers the programs
# reach. Other directories of lib/ have headers of the same name.
mkdir -p "$BIN/inc/graphviz"
for h in cgraph/cgraph cdt/cdt gvc/gvc gvc/gvcext gvc/gvcjob gvc/gvcommon gvc/gvconfig gvc/gvplugin \
  common/types common/arith common/color common/geom common/textspan common/usershape pathplan/pathgeom; do
  ln -s "$TREE/lib/$h.h" "$BIN/inc/graphviz/"
done
for p in api-names api-key-attr dttree-shape; do
  cc -I"$BIN/inc" -I"$BIN/inc/graphviz" "$p.c" -o "$BIN/$p" \
    -L"$TREE/build/lib/cgraph" -L"$TREE/build/lib/gvc" -L"$TREE/build/lib/cdt" -lcgraph -lgvc -lcdt \
    -Wl,-rpath,"$TREE/build/lib/cgraph" -Wl,-rpath,"$TREE/build/lib/gvc" \
    -Wl,-rpath,"$TREE/build/lib/cdt"
done
for fmt in dot plain; do
  "$BIN/api-names" "$fmt" > "api-names.$fmt.out" 2> "api-names.$fmt.err"
done
"$BIN/api-key-attr" > api-key-attr.out
"$BIN/dttree-shape" > dttree-shape.out
git -C "$TREE" rev-parse HEAD > ORACLE
