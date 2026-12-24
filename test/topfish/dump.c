/* SPDX-License-Identifier: EPL-2.0 */
/*
 * Runs Graphviz's own topological fisheye on one graph from stdin and prints every
 * step as JSON on stdout. Built and run by regenerate.mjs.
 *
 * The Graphviz sources are included, not linked, so that their static functions and
 * random numbers can be recorded. regenerate.mjs makes `delaunay.c`, a copy whose
 * two functions named below are renamed, and puts `hier.c` next to an empty
 * smyrnadefs.h, because the real one needs GTK. Nothing else is changed.
 *
 * Input: nodes edges dist2_limit views, then x y per node, tail head per edge, and
 * focus width height distortion fine_nodes coarsening per view.
 */
#include <math.h>
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

#include <neatogen/sparsegraph.h>

static v_data *delaunay_triangulation(double *x, double *y, int n);
#include "delaunay.c" /* original_delaunay_triangulation, original_UG_graph */

static int recorded_rand(void);
#define rand recorded_rand
#include <topfish/hierarchy.c>
#undef rand
#undef A
#undef B
#undef C
#undef D
#include <topfish/rescale_layout.c>
#include "hier.c"

static const char *separator = "";

static void key(const char *name) {
  printf("%s\"%s\":", separator, name);
  separator = ",";
}

static void open_with(char bracket) {
  putchar(bracket);
  separator = "";
}

static void close_with(char bracket) {
  putchar(bracket);
  separator = ",";
}

static void element(void) {
  fputs(separator, stdout);
  separator = ",";
}

static void integer(int value) {
  element();
  printf("%d", value);
}

/* 17 digits give back the same double, and so the same float. JSON has no NaN. */
static void number(double value) {
  element();
  if (isfinite(value)) {
    printf("%.17g", value);
  } else {
    printf("null");
  }
}

static void lists(const char *name, const v_data *graph, int n) {
  key(name);
  open_with('[');
  for (int i = 0; graph != NULL && i < n; i++) {
    element();
    open_with('[');
    for (int j = 1; j < graph[i].nedges; j++) integer(graph[i].edges[j]);
    close_with(']');
  }
  close_with(']');
}

static v_data *delaunay_triangulation(double *x, double *y, int n) {
  v_data *graph = original_delaunay_triangulation(x, y, n);
  lists("triangulation", graph, n);
  return graph;
}

v_data *UG_graph(double *x, double *y, int n) {
  v_data *graph = original_UG_graph(x, y, n);
  lists("ug", graph, n);
  return graph;
}

static int *drawn;
static size_t ndrawn, drawn_capacity;

static int recorded_rand(void) {
  if (ndrawn == drawn_capacity) {
    drawn_capacity = drawn_capacity == 0 ? 1024 : 2 * drawn_capacity;
    drawn = realloc(drawn, drawn_capacity * sizeof(int));
    if (drawn == NULL) abort();
  }
  return drawn[ndrawn++] = rand();
}

/* makeGraph of cmd/smyrna/topfisheyeview.c: a node's edges out, then in, each in
 * the order they were made, as agfstedge and agnxtedge give them. */
static v_data *make_graph(int nv, int ne, const int *ends) {
  v_data *graph = gv_calloc((size_t)nv, sizeof(v_data));
  int *edges = gv_calloc((size_t)(2 * ne + nv), sizeof(int));
  float *ewgts = gv_calloc((size_t)(2 * ne + nv), sizeof(float));
  for (int i = 0; i < nv; i++) {
    int count = 1;
    graph[i].edges = edges;
    graph[i].ewgts = ewgts;
    for (int side = 0; side < 2; side++) {
      for (int e = 0; e < ne; e++) {
        if (ends[2 * e + side] != i) continue;
        edges[count] = ends[2 * e + 1 - side];
        ewgts[count++] = 1;
      }
    }
    graph[i].nedges = count;
    edges[0] = i;
    ewgts[0] = (float)(1 - count);
    edges += count;
    ewgts += count;
  }
  return graph;
}

static bool same_level(const Hierarchy *hp, int level) {
  const int n = LIST_GET(&hp->nvtxs, (size_t)level);
  if (LIST_GET(&hp->nvtxs, (size_t)level - 1) != n) return false;
  const ex_vtx_data *a = LIST_GET(&hp->geom_graphs, (size_t)level - 1);
  const ex_vtx_data *b = LIST_GET(&hp->geom_graphs, (size_t)level);
  const int *v2cv = LIST_GET(&hp->v2cv, (size_t)level - 1);
  for (int i = 0; i < n; i++) {
    if (v2cv[i] != i || a[i].size != b[i].size || a[i].x_coord != b[i].x_coord ||
        a[i].y_coord != b[i].y_coord) return false;
  }
  return true;
}

static void print_level(const Hierarchy *hp, int level) {
  const int n = LIST_GET(&hp->nvtxs, (size_t)level);
  const v_data *graph = LIST_GET(&hp->graphs, (size_t)level);
  const ex_vtx_data *geom = LIST_GET(&hp->geom_graphs, (size_t)level);
  element();
  open_with('{');
  key("n");
  printf("%d", n);
  lists("graph", graph, n);
  key("weights");
  open_with('[');
  for (int i = 0; i < n; i++) {
    for (int j = 0; j < graph[i].nedges; j++) number(graph[i].ewgts[j]);
  }
  close_with(']');
  key("geom");
  open_with('[');
  for (int i = 0; i < n; i++) {
    element();
    open_with('[');
    for (int j = 1; j < geom[i].nedges; j++) integer(geom[i].edges[j]);
    close_with(']');
  }
  close_with(']');
  key("sizes");
  open_with('[');
  for (int i = 0; i < n; i++) integer(geom[i].size);
  close_with(']');
  key("xy");
  open_with('[');
  for (int i = 0; i < n; i++) {
    number(geom[i].x_coord);
    number(geom[i].y_coord);
  }
  close_with(']');
  key("cv2v");
  open_with('[');
  for (int i = 0; level > 0 && i < 2 * n; i++) integer(LIST_GET(&hp->cv2v, (size_t)level)[i]);
  close_with(']');
  key("v2cv");
  open_with('[');
  for (int i = 0; level < hp->nlevels - 1 && i < n; i++) {
    integer(LIST_GET(&hp->v2cv, (size_t)level)[i]);
  }
  close_with(']');
  close_with('}');
}

/* Prints the levels up to the first one that merged nothing. All levels after that
 * one must be the same as it: `stalled` says that they are. */
static void print_hierarchy(const Hierarchy *hp) {
  key("random");
  open_with('[');
  for (size_t i = 0; i < ndrawn; i++) integer(drawn[i]);
  close_with(']');
  key("nlevels");
  printf("%d", hp->nlevels);
  int last = 1;
  while (last < hp->nlevels && !same_level(hp, last)) last++;
  bool stalled = last < hp->nlevels;
  for (int level = last; level < hp->nlevels; level++) stalled = stalled && same_level(hp, level);
  key("stalled");
  printf("%s", stalled ? "true" : "false");
  key("levels");
  open_with('[');
  for (int level = 0; level < last; level++) print_level(hp, level);
  close_with(']');
}

typedef struct {
  int level;
  int node;
} item_t;

/* The active nodes in the order of set_active_physical_coords. */
static int collect(const Hierarchy *hp, int node, int level, item_t *items, int count) {
  if (LIST_GET(&hp->geom_graphs, (size_t)level)[node].active_level == level) {
    items[count] = (item_t){level, node};
    return count + 1;
  }
  const int *cv2v = LIST_GET(&hp->cv2v, (size_t)level);
  count = collect(hp, cv2v[2 * node], level - 1, items, count);
  if (cv2v[2 * node + 1] >= 0) count = collect(hp, cv2v[2 * node + 1], level - 1, items, count);
  return count;
}

static int place(const item_t *items, int count, int level, int node) {
  for (int i = 0; i < count; i++) {
    if (items[i].level == level && items[i].node == node) return i;
  }
  abort();
}

/* The lines of drawtopfishedges in cmd/smyrna/topfisheyeview.c, without animation and
 * without the window's edge, as pairs of places in `items`. */
static void print_drawn_edges(Hierarchy *hp, const item_t *items, int count) {
  key("edges");
  open_with('[');
  for (int i = 0; i < count; i++) {
    const int level = items[i].level;
    const v_data *node = &LIST_GET(&hp->graphs, (size_t)level)[items[i].node];
    for (int j = 1; j < node->nedges; j++) {
      int other_level, other;
      find_active_ancestor_info(hp, level, node->edges[j], &other_level, &other);
      if (LIST_GET(&hp->geom_graphs, (size_t)other_level)[other].active_level != other_level) continue;
      integer(i);
      integer(place(items, count, other_level, other));
    }
  }
  close_with(']');
}

static void print_items(Hierarchy *hp, int nn, const item_t *items, int count) {
  key("counts");
  open_with('[');
  for (int i = 0; i < count; i++) {
    integer(LIST_GET(&hp->geom_graphs, (size_t)items[i].level)[items[i].node].size);
  }
  close_with(']');
  key("representatives");
  open_with('[');
  for (int i = 0; i < count; i++) integer(find_leftmost_descendant(hp, items[i].node, items[i].level));
  close_with(']');
  key("positions");
  open_with('[');
  for (int i = 0; i < count; i++) {
    const ex_vtx_data *geom = &LIST_GET(&hp->geom_graphs, (size_t)items[i].level)[items[i].node];
    number(geom->physical_x_coord);
    number(geom->physical_y_coord);
  }
  close_with(']');
  key("itemOf");
  open_with('[');
  for (int i = 0; i < nn; i++) {
    int level, node;
    find_active_ancestor_info(hp, 0, i, &level, &node);
    integer(place(items, count, level, node));
  }
  close_with(']');
  print_drawn_edges(hp, items, count);
}

/* The calls of changetopfishfocus in cmd/smyrna/topfisheyeview.c for one focus. */
static void print_view(Hierarchy *hp, int nn) {
  int focus;
  levelparms_t level = {0};
  reposition_t repos = {0};
  if (scanf("%d %lf %lf %lf %d %lf", &focus, &repos.width, &repos.height, &repos.distortion,
            &level.num_fine_nodes, &level.coarsening_rate) != 6) abort();
  element();
  open_with('{');
  key("focus");
  printf("%d", focus);
  key("width");
  printf("%.17g", repos.width);
  key("height");
  printf("%.17g", repos.height);
  key("distortion");
  printf("%.17g", repos.distortion);
  key("fineNodes");
  printf("%d", level.num_fine_nodes);
  key("coarsening");
  printf("%.17g", level.coarsening_rate);

  focus_t *fs = initFocus((size_t)nn);
  fs->num_foci = 1;
  fs->foci_nodes[0] = focus;
  fs->x_foci[0] = LIST_GET(&hp->geom_graphs, 0)[focus].x_coord;
  fs->y_foci[0] = LIST_GET(&hp->geom_graphs, 0)[focus].y_coord;
  set_active_levels(hp, fs->foci_nodes, fs->num_foci, &level);
  positionAllItems(hp, fs, &repos);

  item_t *items = gv_calloc((size_t)nn, sizeof(item_t));
  int count = 0;
  const int top = hp->nlevels - 1;
  for (int i = 0; i < LIST_GET(&hp->nvtxs, (size_t)top); i++) count = collect(hp, i, top, items, count);
  print_items(hp, nn, items, count);
  free(items);
  close_with('}');
}

int main(void) {
  int nn, ne, dist2_limit, views;
  if (scanf("%d %d %d %d", &nn, &ne, &dist2_limit, &views) != 4) return 1;
  double *x = gv_calloc((size_t)nn, sizeof(double));
  double *y = gv_calloc((size_t)nn, sizeof(double));
  int *ends = gv_calloc((size_t)(2 * ne + 1), sizeof(int));
  for (int i = 0; i < nn; i++) {
    if (scanf("%lf %lf", &x[i], &y[i]) != 2) return 1;
  }
  for (int i = 0; i < 2 * ne; i++) {
    if (scanf("%d", &ends[i]) != 1) return 1;
  }
  open_with('{');
  Hierarchy *hp = makeHier(nn, ne, make_graph(nn, ne, ends), x, y, dist2_limit != 0);
  print_hierarchy(hp);
  key("views");
  open_with('[');
  for (int i = 0; i < views; i++) print_view(hp, nn);
  close_with(']');
  close_with('}');
  putchar('\n');
  return 0;
}
