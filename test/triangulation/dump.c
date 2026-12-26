/* SPDX-License-Identifier: EPL-2.0 */
/*
 * Runs Graphviz's own delaunay_tri, UG_graph and mkSurface on points from stdin and
 * prints what they return. Built by regenerate.mjs and linked with the oracle's own
 * libneatogen.a, with link-time optimization as the plugin is, so that the code and
 * its rounding are those `neato` and `sfdp` run.
 *
 * Input, once per run: a letter (T, U or S), the number of points, the number of
 * segments, then x and y of each point and the two ends of each segment. A coordinate
 * may be `nan` or `inf`. Output: one line of integers per run.
 *   T: the ends of each edge
 *   U: for each point, the number of its neighbours and then the neighbours
 *   S: the number of faces, the corners of each face, the neighbours of each face
 */
#include <neatogen/delaunay.h>
#include <stdio.h>
#include <stdlib.h>

static void print_edges(double *x, double *y, int n) {
  int n_edges = 0;
  int *edges = delaunay_tri(x, y, n, &n_edges);
  for (int i = 0; i < 2 * n_edges; i++) printf("%d ", edges[i]);
  free(edges);
}

static void print_graph(double *x, double *y, int n) {
  v_data *graph = UG_graph(x, y, n);
  for (int i = 0; i < n; i++) {
    printf("%d ", graph[i].nedges - 1);
    for (int j = 1; j < graph[i].nedges; j++) printf("%d ", graph[i].edges[j]);
  }
  freeGraph(graph);
}

static void print_surface(double *x, double *y, int n, int *segs, int n_segs) {
  surface_t *sf = mkSurface(x, y, n, segs, n_segs);
  printf("%d ", sf->nfaces);
  for (int i = 0; i < 3 * sf->nfaces; i++) printf("%d ", sf->faces[i]);
  for (int i = 0; i < 3 * sf->nfaces; i++) printf("%d ", sf->neigh[i]);
  freeSurface(sf);
}

int main(void) {
  char kind;
  int n, n_segs;
  setvbuf(stdout, NULL, _IOLBF, 0); /* so that a crash loses no finished line */
  while (scanf(" %c %d %d", &kind, &n, &n_segs) == 3) {
    double *x = malloc(sizeof(double) * (size_t)(n + 1));
    double *y = malloc(sizeof(double) * (size_t)(n + 1));
    int *segs = malloc(sizeof(int) * (size_t)(2 * n_segs + 1));
    for (int i = 0; i < n; i++)
      if (scanf("%lf %lf", &x[i], &y[i]) != 2) return 1;
    for (int i = 0; i < 2 * n_segs; i++)
      if (scanf("%d", &segs[i]) != 1) return 1;
    if (kind == 'T') print_edges(x, y, n);
    else if (kind == 'U') print_graph(x, y, n);
    else print_surface(x, y, n, segs, n_segs);
    printf("\n");
    free(x);
    free(y);
    free(segs);
  }
  return 0;
}
