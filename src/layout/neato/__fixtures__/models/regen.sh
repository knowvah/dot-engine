#!/usr/bin/env bash
# SPDX-License-Identifier: EPL-2.0
# Regenerates the part-8 model probe fixtures with the carried oracle,
# -Kneato -Txdot: one <case>.xdot and <case>.xdot.stderr per <case>.gv.
#
# The KK circuit and mds cases are carried 16.1.3 captures (graphviz#2889, oracle
# patch 0012). The others are older captures that still match it within 0.01, so
# regenerating them only moves last digits.
#
# Usage: GVBINDIR=<full plugin dir> bash regen.sh [case...]
set -euo pipefail
DOT=${DOT:-$HOME/git/sseely/graphviz-carried-1613/build/cmd/dot/dot}
cd "$(dirname "$0")"
[ "$#" -gt 0 ] || set -- *.gv
for f in "$@"; do
  c=${f%.gv}
  "$DOT" -Kneato -Txdot "$c.gv" > "$c.xdot" 2> "$c.xdot.stderr"
done
