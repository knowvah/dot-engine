// SPDX-License-Identifier: EPL-2.0
// Issue #321: the shape lib/cdt/dttree.c leaves a tree in after DT_SEARCH.
// The trees are built by hand, so the search is the only thing that shapes them.
// src/cdt/splay-search.test.ts holds the port to these lines.
#include <graphviz/cdt.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct {
  Dtlink_t link;
  int key;
} item_t;

static int cmp(void *a, void *b) { return *(int *)a - *(int *)b; }

static Dtdisc_t disc = {
    .key = offsetof(item_t, key),
    .size = sizeof(int),
    .link = offsetof(item_t, link),
    .comparf = cmp,
};

static Dtlink_t *node(int key, Dtlink_t *l, Dtlink_t *r) {
  item_t *const it = calloc(1, sizeof(item_t));
  it->key = key;
  it->link.hl._left = l;
  it->link.right = r;
  return &it->link;
}
#define LEAF(k) node(k, NULL, NULL)

static void show(const Dtlink_t *n) {
  if (n == NULL) {
    printf("null");
  } else if (n->hl._left == NULL && n->right == NULL) {
    printf("%d", ((const item_t *)n)->key);
  } else {
    printf("[%d, ", ((const item_t *)n)->key);
    show(n->hl._left);
    printf(", ");
    show(n->right);
    printf("]");
  }
}

static void search(Dtlink_t *root, int key) {
  Dt_t *const dt = dtopen(&disc, Dtoset);
  dt->data.here = root;
  show(root);
  item_t probe = {.key = key};
  const void *const hit = dtsearch(dt, &probe);
  printf(" ? %d -> %s ", key, hit == NULL ? "missing" : "found");
  show(dt->data.here);
  printf("\n");
}

static Dtlink_t *deep(void) {
  return node(50, node(20, LEAF(10), node(30, LEAF(25), node(40, LEAF(35), LEAF(45)))), LEAF(60));
}
static Dtlink_t *mirror(void) {
  return node(50, LEAF(40), node(80, node(70, node(60, LEAF(55), LEAF(65)), LEAF(75)), LEAF(90)));
}

int main(void) {
  const int deepKeys[] = {35, 45, 36, 5, 25, 99};
  const int mirrorKeys[] = {55, 65, 64, 99, 75, 1};
  for (int i = 0; i < 6; i++) search(deep(), deepKeys[i]);
  for (int i = 0; i < 6; i++) search(mirror(), mirrorKeys[i]);
  // a root with no child on the side the key is on
  search(node(5, NULL, LEAF(7)), 3);
  search(node(5, LEAF(3), NULL), 7);
  return 0;
}
