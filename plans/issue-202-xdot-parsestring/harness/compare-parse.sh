#!/usr/bin/env bash
# SPDX-License-Identifier: EPL-2.0
# Native libxdot against the port on harness/cases.txt, line by line. Exits 1
# when any line differs, and then keeps both sides' output for inspection.
# Usage (repo root): bash plans/issue-202-xdot-parsestring/harness/compare-parse.sh
set -euo pipefail
H="$(cd "$(dirname "$0")" && pwd)"
W="$(mktemp -d "${TMPDIR:-/tmp}/c202-parse.XXXXXX")"
NATIVE="$(bash "$H/build-xdot-native.sh" "$W")"
"$NATIVE" < "$H/cases.txt" > "$W/native.txt"
npx tsx "$H/xdot-port.ts" < "$H/cases.txt" > "$W/port.txt"
if paste -d '\t' "$H/cases.txt" "$W/native.txt" "$W/port.txt" |
  awk -F '\t' '{ v = ($2 == $3) ? "SAME" : "DIFF"; n += (v == "SAME"); printf "%s\t%s\tnative=%s\tport=%s\n", v, $1, $2, $3 } END { printf "%d/%d SAME\n", n, NR; exit (n != NR) }'; then
  rm -rf "$W"
else
  echo "lines differ: native output is $W/native.txt, port output is $W/port.txt" >&2
  exit 1
fi
