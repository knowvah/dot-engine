// SPDX-License-Identifier: EPL-2.0
// The host pow for pairs of hex doubles; prints the bits of x, y and pow(x, y).
#include <math.h>
#include <stdio.h>

typedef union {
  double d;
  unsigned long long u;
} bits_t;

int main(void) {
  bits_t x, y;
  while (scanf("%la %la", &x.d, &y.d) == 2) {
    volatile double vx = x.d, vy = y.d; // no constant folding: call the host pow
    const bits_t r = {.d = pow(vx, vy)};
    printf("%llx %llx %llx\n", x.u, y.u, r.u);
  }
}
