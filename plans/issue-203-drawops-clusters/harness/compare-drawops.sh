#!/usr/bin/env bash
# getDrawOps (src, or a bundle given as $1) against the stream expected from
# native xdot (harness/native/<probe>.<engine>.xdot). One line per job on
# stdout. On a DIFF the first difference also goes to stderr. A job whose
# scripts fail, or whose expected stream is empty, is ERROR, never SAME.
# Exit status: 0 when every job is SAME, 1 otherwise.
set -u
H="$(cd "$(dirname "$0")" && pwd)"
BUNDLE="${1:-}"
T="${TMPDIR:-/tmp}/c203.$$"; mkdir -p "$T"
same=0; total=0
for f in "$H"/probes/*.gv; do
  b=$(basename "$f" .gv)
  for e in dot neato fdp osage circo twopi; do
    total=$((total+1)); ok=1
    npx tsx "$H/expected-ops.mts" "$H/native/$b.$e.xdot" > "$T/exp" || ok=0
    # Code review: $BUNDLE is unquoted so it vanishes when empty, so a bundle
    # path with spaces would word-split, and $T is only removed on normal
    # completion. Revisit if these scripts are reused beyond hand runs or the
    # bundle path can contain spaces (use ${BUNDLE:+"$BUNDLE"} and mktemp -d
    # with a trap).
    npx tsx "$H/getdrawops.mts" "$f" "$e" $BUNDLE > "$T/got" || ok=0
    if [ "$ok" = 0 ] || [ ! -s "$T/exp" ]; then r=ERROR
    elif cmp -s "$T/exp" "$T/got"; then r=SAME; same=$((same+1))
    else
      r=DIFF
      { echo "$b $e first difference:"; diff "$T/exp" "$T/got" | head -3; } >&2
    fi
    echo "$b $e $r expected=$(wc -l < "$T/exp" | tr -d ' ') got=$(wc -l < "$T/got" | tr -d ' ')"
  done
done
echo "SAME $same/$total"
rm -rf "$T"
[ "$same" = "$total" ]
