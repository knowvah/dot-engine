#!/usr/bin/env bash
# SPDX-License-Identifier: EPL-2.0
# Build the native parse oracle (xdot-strings.c) against the carried build's
# libxdot and print the binary's path. The graphviz tree is only read.
# Usage (repo root): bash build-native.sh <out-dir>
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../../.." && pwd)"
OUT="${1:?usage: build-native.sh <out-dir>}/xdot-strings"
SRC="$(node -e 'import(process.argv[1]).then((m) => console.log(require("path").dirname(m.ORACLE_GRAPHVIZ_BUILD)))' "$ROOT/test/corpus/oracle-paths.mjs")"
LIB="$SRC/build/lib/xdot"
cc -O0 -I"$SRC/lib" -I"$SRC/build" -I"$SRC/build/lib" "$HERE/xdot-strings.c" \
  -L"$LIB" -lxdot -Wl,-rpath,"$LIB" -o "$OUT"
echo "$OUT"
