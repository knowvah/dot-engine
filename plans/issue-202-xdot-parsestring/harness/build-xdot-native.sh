#!/usr/bin/env bash
# SPDX-License-Identifier: EPL-2.0
# Build the #202 native parse oracle from the carried 16.1.2 tree (read-only)
# and print the binary's path. Needs a C compiler (`cc`) and the carried build
# (test/corpus/build-carried-oracle.sh). The tree is the one
# test/corpus/oracle-paths.mjs names; set GRAPHVIZ_CARRIED to use another.
# Usage: bash build-xdot-native.sh [out-dir]   (default: a new mktemp directory)
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../../.." && pwd)"
SRC="${GRAPHVIZ_CARRIED:-$(node -e 'import(process.argv[1]).then((m) => console.log(require("path").dirname(m.ORACLE_GRAPHVIZ_BUILD)))' "$ROOT/test/corpus/oracle-paths.mjs")}"
LIB="$SRC/build/lib/xdot"
if ! ls "$LIB"/libxdot.* > /dev/null 2>&1; then
  echo "no libxdot under $LIB: build the carried oracle (test/corpus/build-carried-oracle.sh) or set GRAPHVIZ_CARRIED" >&2
  exit 1
fi
if ! command -v cc > /dev/null; then
  echo "cc not found: this harness needs a C compiler" >&2
  exit 1
fi
OUT="${1:-$(mktemp -d "${TMPDIR:-/tmp}/c202-native.XXXXXX")}/xdot-native"
cc -O0 -I"$SRC/lib" -I"$SRC/build" -I"$SRC/build/lib" "$HERE/xdot-native.c" \
  -L"$LIB" -lxdot -Wl,-rpath,"$LIB" -o "$OUT"
echo "$OUT"
