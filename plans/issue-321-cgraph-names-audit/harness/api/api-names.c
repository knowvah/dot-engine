// SPDX-License-Identifier: EPL-2.0
// Issue #321 (#286): what cgraph and dot do with `%` names a C program makes,
// where no endgraph clears the internal map. Build and run: see run.sh.
// Prints each name agnameof gives, then the dot text, after a dot layout with
// compound edges (mkClustMap).
#include <graphviz/cgraph.h>
#include <graphviz/gvc.h>
#include <stdio.h>

int main(int argc, char **argv) {
  (void)argc;
  GVC_t *gvc = gvContext();
  Agraph_t *g = agopen("G", Agdirected, NULL);
  agattr_text(g, AGRAPH, "compound", "true");
  agattr_text(g, AGEDGE, "lhead", "");
  Agraph_t *a = agsubg(g, "%a", 1);
  Agraph_t *b = agsubg(g, "%b", 1);
  Agraph_t *u = agsubg(g, NULL, 1);
  Agraph_t *v = agsubg(g, NULL, 1);
  Agsym_t *cl = agattr_text(g, AGRAPH, "cluster", "");
  Agraph_t *subs[] = {a, b, u, v};
  for (int i = 0; i < 4; i++) agxset(subs[i], cl, "true");
  Agnode_t *x = agnode(a, "%x", 1);
  Agnode_t *y = agnode(b, "y", 1);
  Agnode_t *n = agnode(g, NULL, 1);
  agnode(u, "p", 1);
  agnode(v, "q", 1);
  Agedge_t *e = agedge(g, x, y, "%k", 1);
  Agedge_t *f = agedge(g, x, y, NULL, 1);
  Agedge_t *h = agedge(g, x, n, "%k", 1);
  agset(e, "lhead", "%b");
  printf("graphs %s %s", agnameof(a), agnameof(b));
  printf(" %s", agnameof(u));
  printf(" %s\n", agnameof(v));
  printf("nodes %s %s\n", agnameof(x), agnameof(n));
  printf("edges %s %s %s\n", agnameof(e), agnameof(f) ? agnameof(f) : "NULL", agnameof(h));
  printf("again %d %d %d\n", agsubg(g, "%a", 1) == a, agnode(g, "%x", 1) == x,
         agedge(g, x, y, "%k", 1) == e);
  fflush(stdout);
  gvLayout(gvc, g, "dot");
  gvRender(gvc, g, argv[1], stdout);
  gvFreeLayout(gvc, g);
  agclose(g);
  return gvFreeContext(gvc);
}
