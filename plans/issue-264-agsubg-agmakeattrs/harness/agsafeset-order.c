// SPDX-License-Identifier: EPL-2.0
// #264 planning probe: what cgraph gives subgraphs built in code, the way the
// port's builder builds them (agsubg, then agsafeset per attribute). Linked
// against the carried 16.1.3 build's libcgraph and libgvc (run with GVBINDIR set
// to the oracle's dot plugin dir); see ../decisions.md.
//
// Build (headers from the source tree, libraries from the build), from the
// repo root, then run with GVBINDIR=/tmp/ghl1613-carried:
//   H=plans/issue-264-agsubg-agmakeattrs/harness
//   G=~/git/sseely/graphviz-carried-1613; L=$G/build/lib
//   cc -I$G/lib -I$G/lib/cgraph -I$G/lib/gvc -I$G/lib/common -I$G/lib/pathplan \
//     -I$G/lib/cdt -I$G/build -I$G/build/lib/cgraph -I$G/build/lib/gvc \
//     -I$G/build/lib/common -o $TMPDIR/agsafeset-order $H/agsafeset-order.c \
//     -L$L/cgraph -L$L/cdt -L$L/gvc -lgvc -lcgraph -lcdt \
//     -Wl,-rpath,$L/cgraph -Wl,-rpath,$L/cdt -Wl,-rpath,$L/gvc
#include <cgraph/cgraph.h>
#include <gvc/gvc.h>
#include <stdio.h>

static void show(const char *what, Agraph_t *g) {
  printf("%s label=\"%s\"\n", what, agget(g, "label") ? agget(g, "label") : "(null)");
}

int main(void) {
  Agraph_t *root = agopen("G", Agdirected, NULL);
  agsafeset(root, "label", "R1", "");            // set before create
  Agraph_t *a = agsubg(root, "cluster_a", 1);    // copies R1
  show("a (created after root label=R1)", a);
  agsafeset(root, "label", "R2", "");            // set after create: no pin
  show("a (after root label=R2)", a);
  Agraph_t *b = agsubg(a, "cluster_b", 1);       // views a's dict -> root R2
  show("b (created in a after R2)", b);
  agsafeset(a, "label", "A", "");                // a gets a local symbol
  Agraph_t *c = agsubg(a, "cluster_c", 1);
  show("c (created in a after a label=A)", c);
  show("b (unchanged)", b);
  agsubnode(agsubg(a, "cluster_b", 0), agnode(root, "x", 1), 1);
  agsubnode(agsubg(a, "cluster_c", 0), agnode(root, "y", 1), 1);
  GVC_t *gvc = gvContext();
  gvLayout(gvc, root, "dot");
  gvRender(gvc, root, "dot", stdout);
  gvFreeLayout(gvc, root);
  agclose(root);
  gvFreeContext(gvc);
  return 0;
}
