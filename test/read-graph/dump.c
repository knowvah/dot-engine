/* SPDX-License-Identifier: EPL-2.0 */
/*
 * Prints what Graphviz itself reports for every node and edge of one DOT graph
 * on stdin, as JSON on stdout. Built and run by regenerate.mjs.
 *
 * Every declared attribute is printed, also when its value is empty.
 */
#include <cgraph/cgraph.h>
#include <math.h>
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

static void print_string(const char *s) {
  putchar('"');
  for (; *s != '\0'; s++) {
    const unsigned char c = (unsigned char)*s;
    if (c == '"' || c == '\\') {
      printf("\\%c", c);
    } else if (c < 0x20) {
      printf("\\u%04x", c);
    } else {
      putchar(c);
    }
  }
  putchar('"');
}

static void print_bool(const char *key, bool value) {
  printf("\"%s\":%s", key, value ? "true" : "false");
}

static void print_attributes(Agraph_t *g, void *obj, int kind) {
  const char *separator = "";
  printf("\"attributes\":[");
  for (Agsym_t *sym = agnxtattr(g, kind, NULL); sym != NULL; sym = agnxtattr(g, kind, sym)) {
    const char *value = agxget(obj, sym);
    printf("%s{\"key\":", separator);
    print_string(sym->name);
    printf(",\"value\":");
    print_string(value);
    putchar(',');
    print_bool("html", aghtmlstr(value) != 0);
    putchar('}');
    separator = ",";
  }
  putchar(']');
}

/* The test that neatogen's user_pos applies to a 2-D position. */
static void print_position(Agnode_t *n) {
  const char *pos = agget(n, "pos");
  double x = 0;
  double y = 0;
  printf("\"position\":");
  if (pos != NULL && sscanf(pos, "%lf,%lf", &x, &y) == 2 && isfinite(x) && isfinite(y)) {
    printf("{\"x\":%.17g,\"y\":%.17g}", x, y);
  } else {
    printf("null");
  }
}

static void print_nodes(Agraph_t *g) {
  const char *separator = "";
  printf("\"nodes\":[");
  for (Agnode_t *n = agfstnode(g); n != NULL; n = agnxtnode(g, n)) {
    const char *name = agnameof(n);
    printf("%s{\"name\":", separator);
    print_string(name);
    putchar(',');
    print_bool("htmlName", aghtmlstr(name) != 0);
    putchar(',');
    print_attributes(g, n, AGNODE);
    putchar(',');
    print_position(n);
    putchar('}');
    separator = ",";
  }
  putchar(']');
}

/* Position of `wanted` in agfstnode order. The cases are small, so a scan will do. */
static int index_of(Agraph_t *g, const Agnode_t *wanted) {
  int index = 0;
  for (Agnode_t *n = agfstnode(g); n != NULL && n != wanted; n = agnxtnode(g, n)) {
    index++;
  }
  return index;
}

static int by_sequence(const void *a, const void *b) {
  Agedge_t *const *first = a;
  Agedge_t *const *second = b;
  return (AGSEQ(*first) > AGSEQ(*second)) - (AGSEQ(*first) < AGSEQ(*second));
}

static bool print_edges(Agraph_t *g) {
  const size_t count = (size_t)agnedges(g);
  size_t found = 0;
  Agedge_t **edges = calloc(count + 1, sizeof(*edges));
  if (edges == NULL) {
    return false;
  }
  for (Agnode_t *n = agfstnode(g); n != NULL; n = agnxtnode(g, n)) {
    for (Agedge_t *e = agfstout(g, n); e != NULL && found < count; e = agnxtout(g, e)) {
      edges[found++] = e;
    }
  }
  qsort(edges, found, sizeof(*edges), by_sequence);
  printf("\"edges\":[");
  for (size_t i = 0; i < found; i++) {
    printf("%s{\"tail\":%d,\"head\":%d,", i == 0 ? "" : ",",
           index_of(g, agtail(edges[i])), index_of(g, aghead(edges[i])));
    print_attributes(g, edges[i], AGEDGE);
    putchar('}');
  }
  putchar(']');
  free(edges);
  return found == count;
}

int main(void) {
  Agraph_t *g = agread(stdin, NULL);
  if (g == NULL) {
    fprintf(stderr, "dump: no graph on stdin\n");
    return EXIT_FAILURE;
  }
  putchar('{');
  print_bool("directed", agisdirected(g) != 0);
  putchar(',');
  print_nodes(g);
  putchar(',');
  const bool complete = print_edges(g);
  printf("}\n");
  if (agclose(g) != 0 || !complete || fflush(stdout) != 0) {
    fprintf(stderr, "dump: could not print the whole graph\n");
    return EXIT_FAILURE;
  }
  return EXIT_SUCCESS;
}
