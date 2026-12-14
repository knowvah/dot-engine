// SPDX-License-Identifier: EPL-2.0
// Lay out and render one subgraph of a graph, so that agwrite's top graph is
// not a root: write_dict then walks the subgraph's dictionary with the parent
// view attached. Usage: subg-write <file.gv> <engine> <format> <subgraph>...
// (the names lead from the root down).
#include <gvc.h>
#include <stdio.h>

static int fail(const char *what)
{
    fprintf(stderr, "subg-write: %s\n", what);
    return 2;
}

int main(int argc, char **argv)
{
    if (argc < 5) return fail("usage: subg-write <file.gv> <engine> <format> <subgraph>...");
    GVC_t *gvc = gvContext();
    FILE *fp = fopen(argv[1], "r");
    if (fp == NULL) return fail("cannot open the input");
    Agraph_t *g = agread(fp, NULL);
    fclose(fp);
    if (g == NULL) return fail("cannot parse the input");
    Agraph_t *sg = g;
    for (int i = 4; i < argc; i++)
        if ((sg = agsubg(sg, argv[i], 0)) == NULL) return fail("no such subgraph");
    if (gvLayout(gvc, sg, argv[2]) != 0) return 1;
    return gvRender(gvc, sg, argv[3], stdout);
}
