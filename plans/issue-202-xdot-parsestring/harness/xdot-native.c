// SPDX-License-Identifier: EPL-2.0
// Native parse oracle for issue #202: one xdot string per stdin line; prints
// "NULL" when parseXDot returns NULL, else "cnt=<n> err=<0|1> <sprintXDot>".
// Build: see build-xdot-native.sh (links the carried 16.1.2 libxdot).
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <xdot/xdot.h>

int main(void) {
  char line[65536];
  while (fgets(line, sizeof line, stdin)) {
    line[strcspn(line, "\n")] = '\0';
    xdot *x = parseXDot(line);
    if (!x) {
      puts("NULL");
      continue;
    }
    char *s = sprintXDot(x);
    printf("cnt=%zu err=%d %s\n", x->cnt, (x->flags & XDOT_PARSE_ERROR) ? 1 : 0, s);
    free(s);
    freeXDot(x);
  }
  return 0;
}
