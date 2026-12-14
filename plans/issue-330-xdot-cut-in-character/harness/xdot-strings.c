// SPDX-License-Identifier: EPL-2.0
// Native parse oracle for issues #330 and #361: one xdot string per stdin
// line; prints "NULL", or "cnt=<n> err=<0|1>" and then, per op that holds
// strings, " <kind>:<hex>[,<hex>...]" with the bytes libxdot stored.
// Build: see build-native.sh (links the carried 16.1.3 libxdot).
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <xdot/xdot.h>

static void hex(const char *s) {
  for (; *s; s++)
    printf("%02x", (unsigned char)*s);
}

static void stops(const xdot_color_stop *st, int n) {
  for (int i = 0; i < n; i++) {
    if (i > 0)
      putchar(',');
    hex(st[i].color);
  }
}

static void grad(const xdot_color *c) {
  if (c->type == xd_linear)
    stops(c->u.ling.stops, c->u.ling.n_stops);
  else
    stops(c->u.ring.stops, c->u.ring.n_stops);
}

static void printOp(const xdot_op *op) {
  switch (op->kind) {
  case xd_text: printf(" text:"); hex(op->u.text.text); break;
  case xd_fill_color: printf(" fill_color:"); hex(op->u.color); break;
  case xd_pen_color: printf(" pen_color:"); hex(op->u.color); break;
  case xd_font: printf(" font:"); hex(op->u.font.name); break;
  case xd_style: printf(" style:"); hex(op->u.style); break;
  case xd_image: printf(" image:"); hex(op->u.image.name); break;
  case xd_grad_fill_color: printf(" grad_fill_color:"); grad(&op->u.grad_color); break;
  case xd_grad_pen_color: printf(" grad_pen_color:"); grad(&op->u.grad_color); break;
  default: printf(" other"); break;
  }
}

int main(void) {
  char line[65536];
  while (fgets(line, sizeof line, stdin)) {
    // fgets splits a line that does not fit: that would be two parses.
    if (!strchr(line, '\n') && !feof(stdin)) {
      fprintf(stderr, "xdot-strings: line of %zu bytes or more\n", sizeof line);
      return EXIT_FAILURE;
    }
    line[strcspn(line, "\n")] = '\0';
    xdot *x = parseXDot(line);
    if (!x) {
      puts("NULL");
      continue;
    }
    printf("cnt=%zu err=%d", x->cnt, (x->flags & XDOT_PARSE_ERROR) ? 1 : 0);
    for (size_t i = 0; i < x->cnt; i++)
      printOp(&x->ops[i]);
    putchar('\n');
    freeXDot(x);
  }
  return 0;
}
