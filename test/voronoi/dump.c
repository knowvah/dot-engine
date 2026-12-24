/* SPDX-License-Identifier: EPL-2.0 */
/*
 * Runs Graphviz's own voronoi() on sites from stdin and prints the polygon it finds
 * for each. Built by regenerate.mjs and linked with the oracle's own libneatogen.a.
 *
 * Input, once per run: sites, the clipping window as xmin ymin xmax ymax, then the
 * coordinates. Output, once per run: for each site, its vertex count and vertices.
 */
#include <float.h>
#include <math.h>
#include <neatogen/neato.h>
#include <neatogen/edges.h>
#include <neatogen/geometry.h>
#include <neatogen/info.h>
#include <neatogen/voronoi.h>
#include <stdio.h>
#include <stdlib.h>

static Site **sites;
static size_t next;

/* adjust.c:scomp */
static int scomp(const void *a, const void *b) {
  const Site *s = *(Site *const *)a, *t = *(Site *const *)b;
  if (s->coord.y != t->coord.y) return s->coord.y < t->coord.y ? -1 : 1;
  if (s->coord.x != t->coord.x) return s->coord.x < t->coord.x ? -1 : 1;
  return 0;
}

static Site *next_site(void *context) {
  (void)context;
  return next < nsites ? sites[next++] : NULL;
}

int main(void) {
  while (scanf("%zu %lf %lf %lf %lf", &nsites, &pxmin, &pymin, &pxmax, &pymax) == 5) {
    geominit();
    nodeInfo = calloc(nsites, sizeof(Info_t));
    sites = calloc(nsites, sizeof(Site *));
    xmin = DBL_MAX;
    xmax = -DBL_MAX;
    for (size_t i = 0; i < nsites; i++) {
      Site *s = &nodeInfo[i].site;
      if (scanf("%lf %lf", &s->coord.x, &s->coord.y) != 2) return 1;
      s->sitenbr = i;
      sites[i] = s;
      xmin = fmin(xmin, s->coord.x);
      xmax = fmax(xmax, s->coord.x);
    }
    qsort(sites, nsites, sizeof(Site *), scomp);
    ymin = sites[0]->coord.y;
    ymax = sites[nsites - 1]->coord.y;
    deltax = xmax - xmin;
    next = 0;
    voronoi(next_site, NULL);
    for (size_t i = 0; i < nsites; i++) {
      printf("%zu ", nodeInfo[i].n_verts);
      for (size_t j = 0; j < nodeInfo[i].n_verts; j++)
        printf("%.17g %.17g ", nodeInfo[i].verts[j].x, nodeInfo[i].verts[j].y);
    }
    printf("\n");
  }
  return 0;
}
