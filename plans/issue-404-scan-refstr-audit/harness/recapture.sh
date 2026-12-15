#!/usr/bin/env bash
# SPDX-License-Identifier: EPL-2.0
# Issue #404: capture native (carried 16.1.3) stdout and stderr for every probe,
# read on stdin as compare.mjs does. Writes native/<probe>.<fmt>.{out,err}.
set -euo pipefail
cd "$(dirname "$0")"
DOT=${DOT_BIN:-$HOME/git/sseely/graphviz-carried-1613/build/cmd/dot/dot}
mkdir -p native
for f in probes/*.gv; do
  p=$(basename "$f" .gv); e=${p%%-*}
  case $e in neato|fdp|sfdp|circo|twopi|osage|patchwork) gv=/tmp/ghl1613-carried-all ;; *) e=dot; gv=/tmp/ghl1613-carried ;; esac
  # Code review: a missing $DOT or wiped GVBINDIR writes empty native files
  # (every call ends in || true). Revisit if native/ is recaptured.
  for fmt in plain dot xdot json svg; do
    GVBINDIR=$gv "$DOT" -K"$e" -T"$fmt" < "$f" > "native/$p.$fmt.out" 2> "native/$p.$fmt.err" || true
  done
done
git -C "$(dirname "$DOT")" describe --always > native/ORACLE 2>/dev/null || echo carried-16.1.3 > native/ORACLE
