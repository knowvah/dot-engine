#!/usr/bin/env bash
# SPDX-License-Identifier: EPL-2.0
# Port bundle against the saved native xdot/json output and stderr of every
# harness/probes/*.gv (native captured with the carried 16.1.2 oracle). Exits 1
# when any job differs, and then keeps the port's files and names both sides.
# Usage (repo root): bash plans/issue-202-xdot-parsestring/harness/compare-probes.sh <bundle.mjs>
# Build the head bundle with
#   npx esbuild src/index.ts --bundle --format=esm --outfile=$TMPDIR/c202-head.mjs
# and the base bundle as ../batch-2/T2-verify-squash.md (Gate 5) says.
set -euo pipefail
H="$(cd "$(dirname "$0")" && pwd)"
BUNDLE="${1:?usage: compare-probes.sh <bundle.mjs>  (see the header for how to build one)}"
T="$(mktemp -d "${TMPDIR:-/tmp}/c202-probes.XXXXXX")"
same=0; total=0
for f in "$H"/probes/*.gv; do
  b="$(basename "$f" .gv)"
  for fmt in xdot json; do
    node test/tools/bd-job.ts "$BUNDLE" "$f" dot "$fmt" > "$T/$b.$fmt.raw"
    awk '/^--stderr--$/ { exit } { print }' "$T/$b.$fmt.raw" | sed -e '$ { /^$/ d; }' > "$T/$b.$fmt"
    awk 'f { print } /^--stderr--$/ { f = 1 }' "$T/$b.$fmt.raw" > "$T/$b.$fmt.stderr"
    out=SAME; err=SAME
    if [ "$fmt" = json ]; then
      # json: deep-equal after JSON.parse (the library's json differs from native's
      # text layout and key order, not its values).
      node -e 'const fs = require("fs"); const [a, b] = process.argv.slice(1).map((p) => JSON.parse(fs.readFileSync(p, "utf8"))); process.exit(require("util").isDeepStrictEqual(a, b) ? 0 : 1);' \
        "$H/native/$b.$fmt" "$T/$b.$fmt" || out=DIFF
    else
      diff -q <(sed -e '$a\' "$H/native/$b.$fmt") <(sed -e '$a\' "$T/$b.$fmt") > /dev/null || out=DIFF
    fi
    diff -q <(sed -e 's/[[:space:]]*$//' "$H/native/$b.$fmt.stderr" | sed '/^$/d') \
            <(sed -e 's/[[:space:]]*$//' "$T/$b.$fmt.stderr" | sed '/^$/d') > /dev/null || err=DIFF
    total=$((total + 1))
    printf '%s\t%s\tout=%s\tstderr=%s\n' "$b" "$fmt" "$out" "$err"
    if [ "$out$err" = SAMESAME ]; then
      same=$((same + 1))
    else
      echo "  native: $H/native/$b.$fmt (.stderr)   port: $T/$b.$fmt (.stderr)" >&2
    fi
  done
done
echo "$same/$total SAME"
if [ "$same" != "$total" ]; then
  echo "port files kept in $T" >&2
  exit 1
fi
rm -rf "$T"
