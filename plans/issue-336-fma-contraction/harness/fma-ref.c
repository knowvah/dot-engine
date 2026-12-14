// SPDX-License-Identifier: EPL-2.0
// Reads (a, b, c) doubles on stdin, writes arm64 fma(a,b,c), fmax(a,b), fmin(a,b).
// Build: cc -O2 -o "$TMPDIR/fma-ref" fma-ref.c
#include <stdio.h>
#include <math.h>
#include <string.h>
#include <stdint.h>
__attribute__((noinline)) double f(double a,double b,double c){return __builtin_fma(a,b,c);}
__attribute__((noinline)) double mx(double a,double b){return fmax(a,b);}
__attribute__((noinline)) double mn(double a,double b){return fmin(a,b);}
int main(void){double d[3];while(fread(d,8,3,stdin)==3){double o[3]={f(d[0],d[1],d[2]),mx(d[0],d[1]),mn(d[0],d[1])};fwrite(o,8,3,stdout);}return 0;}
