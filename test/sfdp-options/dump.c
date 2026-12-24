/* SPDX-License-Identifier: EPL-2.0 */
/*
 * Runs Graphviz's own QuadTree_get_repulsive_force on points from stdin. Built by
 * regenerate.mjs and linked with the oracle's own library.
 *
 * Input, once per run: nodes dim levels p K, then the coordinates. Output: one line per
 * run with the three counts, then the force on each node.
 */
#include <math.h>
#include <sparse/QuadTree.h>
#include <stdio.h>
#include <stdlib.h>

int main(void) {
  int nodes, dim, levels;
  double p, K;
  while (scanf("%d %d %d %lf %lf", &nodes, &dim, &levels, &p, &K) == 5) {
    const size_t size = sizeof(double) * (size_t)(nodes * dim);
    double *x = malloc(size), *force = malloc(size), counts[4];
    for (int i = 0; i < nodes * dim; i++)
      if (scanf("%lf", &x[i]) != 1) return 1;
    QuadTree qt = QuadTree_new_from_point_list(dim, nodes, levels, x);
    QuadTree_get_repulsive_force(qt, force, x, 0.6, p, pow(K, 1 - p), counts);
    for (int i = 0; i < 3; i++) printf("%.17g ", counts[i]);
    for (int i = 0; i < nodes * dim; i++) printf("%.17g ", force[i]);
    printf("\n");
    QuadTree_delete(qt);
    free(x);
    free(force);
  }
  return 0;
}
