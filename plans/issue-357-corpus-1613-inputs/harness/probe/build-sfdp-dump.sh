#!/bin/sh
# SPDX-License-Identifier: EPL-2.0
# Issue #357, T2: a scratch copy of the carried 16.1.3 neato_layout plugin with
# sfdp's spring_electrical.c instrumented (GVTS lines on stderr). Nothing is
# written to the carried tree: the one object is recompiled under $W with the
# build's own flags, swapped into a copy of libsfdpgen.a, and the plugin is
# relinked from the build's link.txt into $W. $W/gvb is a plugin dir that is
# the carried all-engine dir with this plugin in place.
#   sh build-sfdp-dump.sh <W>   then   GVBINDIR=<W>/gvb <carried dot> -Ksfdp ...
# Equivalence check run in #357: with the dump on, -Txdot of tri.gv, 2750,
# 2753 and 2760 (sfdp, fdp, neato) is byte-identical to the carried plugin's.
set -eu
W=$1
S=$HOME/git/sseely/graphviz-carried-1613
B=$S/build
HERE=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$W/lib" "$W/gvb"
cp "$S/lib/sfdpgen/spring_electrical.c" "$W/spring_electrical.c"
(cd "$W" && sed "s#^+++ spring_electrical.c.*#+++ spring_electrical.c#" "$HERE/sfdp-spring-electrical-dump.diff" | patch -s -p0 spring_electrical.c)
FM=$B/lib/sfdpgen/CMakeFiles/sfdpgen.dir/flags.make
DEFS=$(sed -n 's/^C_DEFINES = //p' "$FM")
INCS=$(sed -n 's/^C_INCLUDES = //p' "$FM")
FLAGS=$(sed -n 's/^C_FLAGS = //p' "$FM")
# shellcheck disable=SC2086
/usr/bin/cc $DEFS -I"$S/lib/sfdpgen" $INCS $FLAGS -o "$W/spring_electrical.c.o" -c "$W/spring_electrical.c"
cp "$B/lib/sfdpgen/libsfdpgen.a" "$W/lib/libsfdpgen.a"
ar r "$W/lib/libsfdpgen.a" "$W/spring_electrical.c.o" 2>/dev/null
ranlib "$W/lib/libsfdpgen.a"
LINK=$(sed "s#-o libgvplugin_neato_layout.8.0.18.dylib#-o $W/libgvplugin_neato_layout.8.0.18.dylib#; s#\.\./\.\./lib/sfdpgen/libsfdpgen.a#$W/lib/libsfdpgen.a#g" \
  "$B/plugin/neato_layout/CMakeFiles/gvplugin_neato_layout.dir/link.txt")
(cd "$B/plugin/neato_layout" && eval "$LINK")
for f in /tmp/ghl1613-carried-all/*; do
  n=$(basename "$f")
  case $n in
    libgvplugin_neato_layout*) ln -sf "$W/libgvplugin_neato_layout.8.0.18.dylib" "$W/gvb/$n" ;;
    config8) cp "$f" "$W/gvb/" ;;
    *) ln -sf "$(readlink "$f" || echo "$f")" "$W/gvb/$n" ;;
  esac
done
