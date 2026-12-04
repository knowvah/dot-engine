#!/bin/bash
# SPDX-License-Identifier: EPL-2.0
#
# Issue #300 planning probe: compare two directories of probe.mts-style
# outputs (`<id>.<format>` files; native's are written the same way).
#
#   cmp.sh <dirA> <dirB> <id ...>
#
# Prints `<id> <format> <n>` for svg, xdot, plain and json. <n> is the number
# of `diff` lines between the two files after the svg generator comment is
# dropped; it is 0 when the two are equal once runs of white space are
# collapsed (the port wraps the `<svg>` tag's attributes). json is compared by
# sorted value (jnorm.mjs).
#
# A cell prints ERR, and the exit status is 1, when an input is missing, when
# probe.mts recorded a throw in it (`THREW …`), or when json does not parse:
# a failed render is never a count.
set -euo pipefail

if [ "$#" -lt 3 ]; then
  echo "usage: cmp.sh <dirA> <dirB> <id ...>" >&2
  exit 2
fi
here=$(cd "$(dirname "$0")" && pwd)
A=$1
B=$2
shift 2
status=0

# The file without the svg generator comment's two lines.
strip_comment() {
  grep -v '^<!-- Generated\|^ -->' "$1" || true
}

# True when probe.mts recorded a throw instead of a document.
threw() {
  [ "$(head -c 6 "$1")" = "THREW " ]
}

# One cell: <id> <format>. Prints the count, or returns 1 for ERR.
cell() {
  local a="$A/$1.$2" b="$B/$1.$2" na nb n
  [ -r "$a" ] && [ -r "$b" ] || return 1
  if threw "$a" || threw "$b"; then return 1; fi
  na=$(mktemp)
  nb=$(mktemp)
  if [ "$2" = json ]; then
    if ! node "$here/jnorm.mjs" "$a" > "$na" || ! node "$here/jnorm.mjs" "$b" > "$nb"; then
      rm -f "$na" "$nb"
      return 1
    fi
  else
    strip_comment "$a" > "$na"
    strip_comment "$b" > "$nb"
    if [ "$(tr -s ' \n' ' ' < "$na")" = "$(tr -s ' \n' ' ' < "$nb")" ]; then
      rm -f "$na" "$nb"
      echo 0
      return 0
    fi
  fi
  n=$(diff "$na" "$nb" | grep -c '^[<>]' || true)
  rm -f "$na" "$nb"
  echo "$n"
}

for id in "$@"; do
  for f in svg xdot plain json; do
    if n=$(cell "$id" "$f"); then
      echo "$id $f $n"
    else
      echo "$id $f ERR"
      status=1
    fi
  done
done
exit "$status"
