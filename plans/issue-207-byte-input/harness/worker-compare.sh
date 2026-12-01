#!/usr/bin/env bash
# SPDX-License-Identifier: EPL-2.0
# T4 acceptance: each corpus worker's stdout at the base tree and at the head,
# compared byte for byte.
#   worker-compare.sh <base-tree> <input-file> <engine>
# <base-tree> is `git archive <base>` unpacked with src/parser/dot.js and
# node_modules copied or linked in. Run from the repo root.
# A worker pair is identical only when stdout, stderr and the exit status all
# agree, and the status is printed, so two workers that fail alike are seen.
set -u
base=$1; engine=$3
# The base worker runs inside <base-tree>: the input path must not be relative.
file=$(cd "$(dirname "$2")" && pwd)/$(basename "$2")
tmp=$(mktemp -d)
rc=0
for w in render-one render-one-dot render-one-xdot render-one-plain render-one-json render-one-map; do
  (cd "$base" && npx tsx "test/corpus/$w.ts" "$file" "$engine") > "$tmp/$w.base" 2> "$tmp/$w.base.err"
  base_status=$?
  npx tsx "test/corpus/$w.ts" "$file" "$engine" > "$tmp/$w.head" 2> "$tmp/$w.head.err"
  head_status=$?
  if [ "$base_status" -eq "$head_status" ] && cmp -s "$tmp/$w.base" "$tmp/$w.head" && cmp -s "$tmp/$w.base.err" "$tmp/$w.head.err"; then
    echo "identical  $w  $(wc -c < "$tmp/$w.head" | tr -d ' ') bytes  exit $head_status"
  else
    echo "DIFFERENT  $w  exit base $base_status head $head_status  (outputs kept in $tmp)"; rc=1
  fi
done
exit $rc
