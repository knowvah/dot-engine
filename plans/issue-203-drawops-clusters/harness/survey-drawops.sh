#!/usr/bin/env bash
# Gate 6: getDrawOps (src, or a bundle given as $1) on the reach jobs against
# the stream expected from native xdot (native-reach/<id>.<engine>.xdot,
# carried 16.1.2, captured at planning). One line per job on stdout. On a DIFF
# the first difference also goes to stderr. A job whose scripts fail, or whose
# expected stream is empty, is ERROR, never SAME.
# Exit status: 0 when every job is SAME, 1 otherwise, 2 without a corpus.
#
# The inputs are read from the pristine 16.1.2 checkout's tests/ directory,
# the default ORACLE_CORPUS_ROOT in test/corpus/oracle-paths.mjs gives. Set
# CORPUS_ROOT to read them from somewhere else.
set -u
H="$(cd "$(dirname "$0")" && pwd)"
BUNDLE="${1:-}"
ROOT="${CORPUS_ROOT:-$HOME/git/graphviz-16.1.2/tests}"
if [ ! -d "$ROOT" ]; then
  echo "survey-drawops: corpus root $ROOT not found; set CORPUS_ROOT" >&2
  exit 2
fi
T="${TMPDIR:-/tmp}/s203.$$"; mkdir -p "$T"
same=0; total=0
while read -r id e p; do
  total=$((total+1)); ok=1
  npx tsx "$H/expected-ops.mts" "$H/native-reach/$id.$e.xdot" > "$T/exp" || ok=0
  # Code review: $BUNDLE is unquoted so it vanishes when empty, so a bundle
  # path with spaces would word-split, and $T is only removed on normal
  # completion. Revisit if these scripts are reused beyond hand runs or the
  # bundle path can contain spaces (use ${BUNDLE:+"$BUNDLE"} and mktemp -d
  # with a trap).
  npx tsx "$H/getdrawops.mts" "$ROOT/$p" "$e" $BUNDLE > "$T/got" 2>/dev/null || ok=0
  if [ "$ok" = 0 ] || [ ! -s "$T/exp" ]; then r=ERROR
  elif cmp -s "$T/exp" "$T/got"; then r=SAME; same=$((same+1))
  else
    r=DIFF
    { echo "$id $e first difference:"; diff "$T/exp" "$T/got" | head -3; } >&2
  fi
  echo "$id $e $r expected=$(wc -l < "$T/exp" | tr -d ' ') got=$(wc -l < "$T/got" | tr -d ' ')"
done < "$H/reach-jobs.txt"
echo "SAME $same/$total"
rm -rf "$T"
[ "$same" = "$total" ]
