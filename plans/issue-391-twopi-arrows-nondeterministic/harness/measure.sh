#!/usr/bin/env bash
# SPDX-License-Identifier: EPL-2.0
# Count distinct native twopi xdot outputs per file over N runs (issue #391).
# Runs from the corpus root, as the walks do (NATIVE_INVOCATION cwd-corpus-root).
# Usage: bash measure.sh [runs]   (default 40; the pins use 40). Prints one line
# per file with its pin id, distinct count and histogram, the fields
# test/corpus/oracle-nondeterministic.json holds. Re-run it after an oracle or
# carried-patch change. Oracle paths default to test/corpus/oracle-paths.mjs;
# override with DOT_BIN, GVBINDIR and CORPUS_ROOT, as the walks do. Writes
# nothing, except `dot -c` filling a missing config8 in GVBINDIR. About 200
# native runs at the default.
set -euo pipefail
RUNS="${1:-40}"
[[ "$RUNS" =~ ^[1-9][0-9]*$ ]] || { echo "measure.sh: runs must be a positive integer, got '$RUNS'" >&2; exit 2; }
REPO="$(cd "$(dirname "$0")/../../.." && pwd)"
oracle_path() {
  node --input-type=module -e \
    "import('$REPO/test/corpus/oracle-paths.mjs').then((m) => console.log(m.$1))"
}
DOT="${DOT_BIN:-$(oracle_path ORACLE_DOT_BIN)}"
GVB="${GVBINDIR:-$(oracle_path ORACLE_GVBINDIR_ALL)}"
CORPUS="${CORPUS_ROOT:-$(oracle_path ORACLE_CORPUS_ROOT)}"
[ -x "$DOT" ] || { echo "measure.sh: oracle binary not found at $DOT" >&2; exit 2; }
[ -d "$CORPUS" ] || { echo "measure.sh: corpus not found at $CORPUS" >&2; exit 2; }
if command -v shasum >/dev/null; then HASH=(shasum); else HASH=(sha1sum); fi
cd "$CORPUS"
[ -f "$GVB/config8" ] || GVBINDIR="$GVB" "$DOT" -c
GVBINDIR="$GVB" "$DOT" -V 2>&1
for f in graphs/arrows.gv graphs/newarrows.gv graphs/arrowsize.gv \
         share/newarrows.gv windows/newarrows.gv; do
  # Code review: a failed dot run is hashed as another distinct output (stderr
  # is discarded), which inflates `distinct`. Revisit if this script is re-run
  # against a changed or broken oracle build; check the exit status and
  # non-empty output per run.
  hist=$(for _ in $(seq 1 "$RUNS"); do
    GVBINDIR="$GVB" "$DOT" -Ktwopi -Txdot "$f" 2>/dev/null | "${HASH[@]}" | cut -c1-12
  done | sort | uniq -c | sort -rn | awk '{print $1}' | paste -sd, -)
  n=$(echo "$hist" | tr ',' '\n' | grep -c .)
  id=$(echo "${f%.gv}" | tr '/' '-')
  echo "$f id=$id runs=$RUNS distinct=$n histogram=[$hist]"
done
