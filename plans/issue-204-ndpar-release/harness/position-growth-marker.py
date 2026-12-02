# SPDX-License-Identifier: EPL-2.0
# Issue #204, T2 item 3: add two temporary heap markers to dotPosition in a
# COPY of the tree (never the working tree). Each marker calls a global hook,
# `__i204`, when one is installed; position-growth.mts installs it.
#   usage: python3 position-growth-marker.py <tree-copy>
# The copy is a `git archive <sha> | tar -x -C <tree-copy>` with the working
# tree's node_modules linked in and the generated src/parser/dot.js copied.
import sys
p=sys.argv[1]+'/src/layout/dot/position.ts'
with open(p) as f:
    s=f.read()
M="(globalThis as { __i204?: (n: string) => void }).__i204?.('%s');\n"
a="  const auxRc = createAuxEdges(g, posClusters, compressGraph);\n"
b="  removeAuxEdges(g);\n  return 0;\n"
assert s.count(a)==1 and s.count(b)==1
s=s.replace(a,"  "+M%'before createAuxEdges'+a)
s=s.replace(b,"  removeAuxEdges(g);\n  "+M%'after removeAuxEdges'+"  return 0;\n")
with open(p,'w') as f:
    f.write(s)
