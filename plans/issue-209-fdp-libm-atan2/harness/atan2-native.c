// SPDX-License-Identifier: EPL-2.0
// Issue #209: black-box output of the host libm atan2 (macOS arm64 libSystem).
// Reads "<y> <x>" C hex floats per line on stdin, prints atan2(y, x) as %a.
// Build: cc -O0 -o $TMPDIR/atan2-native atan2-native.c
// Only the function's outputs are observed (the ruling on #209 allows that);
// never disassemble or trace libSystem.
#include <math.h>
#include <stdio.h>

int main(void) {
  double y, x;
  int n;
  while ((n = scanf("%la %la", &y, &x)) == 2) printf("%a\n", atan2(y, x));
  return n == EOF ? 0 : 1; /* a line scanf rejects is an error, not the end */
}
