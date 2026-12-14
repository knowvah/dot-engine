// SPDX-License-Identifier: EPL-2.0
// Issue #321: an edge attribute named `key` that a C program sets is no name.
// cgraph keeps it among the other attributes and prints it in their order; the
// edge's own name prints first. Build and run: see run.sh.
#include <graphviz/cgraph.h>
#include <stdio.h>

int main(void) {
  Agraph_t *g = agopen("G", Agdirected, NULL);
  agattr_text(g, AGEDGE, "key", "");
  agattr_text(g, AGEDGE, "color", "");
  Agnode_t *a = agnode(g, "a", 1);
  Agnode_t *b = agnode(g, "b", 1);
  Agedge_t *plain = agedge(g, a, b, NULL, 1);
  agset(plain, "key", "k1");
  agset(plain, "color", "blue");
  Agedge_t *named = agedge(g, a, b, "n1", 1);
  agset(named, "key", "k1");
  agset(named, "color", "blue");
  agwrite(g, stdout);
  return agclose(g);
}
