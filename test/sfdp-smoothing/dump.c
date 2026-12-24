/* SPDX-License-Identifier: EPL-2.0 */
/*
 * Runs Graphviz's own post_process_smoothing on graphs from stdin and prints the
 * positions it leaves. Built by regenerate.mjs and linked with the oracle's own
 * neato_layout plugin, so that this is the code that `sfdp` runs.
 *
 * Input, once per run: smoothing nodes dim edges K step adaptive beautify, then the
 * two ends of each edge, then the coordinates. Output: one line of coordinates per run.
 */
#include <sfdpgen/post_process.h>
#include <sfdpgen/spring_electrical.h>
#include <sparse/SparseMatrix.h>
#include <stdio.h>
#include <stdlib.h>

static SparseMatrix read_graph(int nodes, int edges) {
  SparseMatrix coord = SparseMatrix_new((size_t)nodes, nodes, 1, MATRIX_TYPE_REAL, FORMAT_COORD);
  double one = 1;
  for (int e = 0; e < edges; e++) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) exit(1);
    SparseMatrix_coordinate_form_add_entry(coord, a, b, &one);
    SparseMatrix_coordinate_form_add_entry(coord, b, a, &one);
  }
  SparseMatrix A = SparseMatrix_from_coordinate_format(coord);
  SparseMatrix_delete(coord);
  return A;
}

int main(void) {
  int smoothing, nodes, dim, edges, adaptive, beautify;
  double K, step;
  while (scanf("%d %d %d %d %lf %lf %d %d", &smoothing, &nodes, &dim, &edges, &K, &step,
               &adaptive, &beautify) == 8) {
    spring_electrical_control ctrl = spring_electrical_control_new();
    ctrl.smoothing = smoothing;
    ctrl.K = K;
    ctrl.p = -1;
    ctrl.step = step;
    ctrl.adaptive_cooling = adaptive != 0;
    ctrl.beautify_leaves = beautify != 0;
    SparseMatrix A = read_graph(nodes, edges);
    double *x = malloc(sizeof(double) * (size_t)(nodes * dim));
    for (int i = 0; i < nodes * dim; i++)
      if (scanf("%lf", &x[i]) != 1) return 1;
    srand(1);
    post_process_smoothing(dim, A, ctrl, x);
    for (int i = 0; i < nodes * dim; i++) printf("%.17g ", x[i]);
    printf("\n");
    SparseMatrix_delete(A);
    free(x);
  }
  return 0;
}
