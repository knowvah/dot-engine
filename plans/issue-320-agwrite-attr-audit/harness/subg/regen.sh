#!/usr/bin/env bash
# SPDX-License-Identifier: EPL-2.0
# Issue #320: native's text for a subgraph laid out and rendered by itself, from
# the carried build (ADR-0003, ADR-0006). Builds subg-write in $TMPDIR. A file is
# replaced only by a run that succeeded and printed something.
#   bash regen.sh
set -eu
cd "$(dirname "$0")"
oracle() { # an export of oracle-paths.mjs, or defaultGvbindir('osage')
  node --input-type=module -e "
    const m = await import(new URL('../../../../test/corpus/oracle-paths.mjs', 'file://' + encodeURI(process.cwd()) + '/'));
    console.log(process.argv[1] === 'plugins' ? m.defaultGvbindir('osage') : m[process.argv[1]]);" "$1"
}
B=$(oracle ORACLE_GRAPHVIZ_BUILD); G=$(dirname "$B"); PLUGINS=$(oracle plugins)
tmp=$(mktemp -d "${TMPDIR:-/tmp}/subg320.XXXXXX"); bin=$tmp/subg-write
trap 'rm -rf "$tmp"' EXIT
[ -f "$PLUGINS/config8" ] || { echo "$PLUGINS/config8 is missing: run GVBINDIR=$PLUGINS <dot> -c" >&2; exit 1; }
${CC:-cc} -w -o "$bin" subg-write.c -I"$G/lib/gvc" -I"$G/lib/cgraph" -I"$G/lib/common" -I"$G/lib/pathplan" \
  -I"$G/lib/cdt" -I"$G/lib" -I"$B" -L"$B/lib/gvc" -L"$B/lib/cgraph" -L"$B/lib/cdt" -lgvc -lcgraph -lcdt \
  -Wl,-rpath,"$B/lib/gvc" -Wl,-rpath,"$B/lib/cgraph" -Wl,-rpath,"$B/lib/cdt" -Wl,-rpath,"$B/lib/pathplan" \
  -Wl,-rpath,"$B/lib/xdot"
for s in "s" "s t"; do for f in dot xdot; do
  GVBINDIR=$PLUGINS "$bin" inherit.gv osage $f $s > "$tmp/out"
  [ -s "$tmp/out" ] || { echo "no output for '$s' $f" >&2; exit 1; }
  mv "$tmp/out" "inherit.${s##* }.$f"
done; done
