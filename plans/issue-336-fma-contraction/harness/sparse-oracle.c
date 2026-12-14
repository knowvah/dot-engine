// SPDX-License-Identifier: EPL-2.0
// Prints src/layout/sfdp/__fixtures__/sparse-oracle.json. With R the source root of the
// carried build (the parent of ORACLE_GRAPHVIZ_BUILD in test/corpus/oracle-paths.mjs):
//   cc -O0 -ffp-contract=off -I$R/lib -I$R/lib/common -I$R/lib/cgraph -I$R/lib/cdt \
//     -I$R/lib/gvc -I$R/lib/pathplan -I$R/build -o "$TMPDIR/sparse-oracle" sparse-oracle.c
//   "$TMPDIR/sparse-oracle" $R/build/plugin/neato_layout/libgvplugin_neato_layout.8.0.18.dylib
// -ffp-contract=off because the inputs must not be fused.
// Code review: remove_overlap is static, so it is found by its offset from distance in
// one build, whose LC_UUID is checked below. Revisit when the oracle is rebuilt: read the
// two addresses with `nm` and the id with `otool -l`.
#include <stdio.h>
#include <stdlib.h>
#include <dlfcn.h>
#include <string.h>
#include <math.h>
#include <mach-o/loader.h>
#include <sparse/SparseMatrix.h>
#define DISTANCE_ADDR 0x3fc14
#define REMOVE_OVERLAP_ADDR 0x27f48
static const unsigned char BUILD_UUID[16]={0x7a,0x47,0x1c,0xd5,0x69,0xe5,0x36,0xb5,0xa9,0xc5,0x55,0x86,0xa0,0x69,0x2c,0xa2};
// seeds of the generator; the test reads them from the fixture
#define MATRIX_SEED 7
#define OVERLAP_SEED 12
/** Is `sym` in the build the two addresses above were read from? */
static int known_build(void*sym){
 Dl_info info; if(!dladdr(sym,&info))return 0;
 const struct mach_header_64*mh=info.dli_fbase; const char*p=(const char*)(mh+1);
 for(uint32_t i=0;i<mh->ncmds;i++){const struct load_command*lc=(const void*)p;
  if(lc->cmd==LC_UUID)return memcmp(((const struct uuid_command*)lc)->uuid,BUILD_UUID,16)==0;
  p+=lc->cmdsize;}
 return 0;}
static long S=1; static double R(void){S=S*16807%2147483647;return S/2147483647.0;}
static void pr(const char*n,int c,double*v){for(int i=0;i<c;i++)if(!isfinite(v[i])){fprintf(stderr,"%s[%d] is not finite: no JSON for it\n",n,i);exit(1);}
 printf("\"%s\": [",n);for(int i=0;i<c;i++)printf("%s%.17g",i?", ":"",v[i]);printf("],\n");}
#define SYM(t,n,...) t(*n)(__VA_ARGS__)=dlsym(h,#n); if(!n){fputs("missing " #n "\n",stderr);return 1;}
int main(int argc,char**argv){
 if(argc!=2){fputs("usage: sparse-oracle <libgvplugin_neato_layout dylib>\n",stderr);return 2;}
 void*h=dlopen(argv[1],RTLD_NOW); if(!h){fprintf(stderr,"%s\n",dlerror());return 1;}
 SYM(double,distance,double*,int,int,int) SYM(double,point_distance,const double*,const double*,int)
 SYM(void,SparseMatrix_multiply_dense,SparseMatrix,const double*,double*,int)
 SYM(SparseMatrix,SparseMatrix_multiply,SparseMatrix,SparseMatrix)
 SYM(SparseMatrix,SparseMatrix_multiply3,SparseMatrix,SparseMatrix,SparseMatrix)
 SYM(double,SparseMatrix_solve,SparseMatrix,int,double*,double*,double,double)
 SYM(SparseMatrix,SparseMatrix_from_coordinate_arrays,size_t,size_t,int,int*,int*,const void*,int,size_t)
 double x[400],y[400];
 puts("{");
 { double o[27]; int c=0; for(int d=2;d<=10;d++)for(int t=0;t<3;t++){S=d+10*t+1;for(int i=0;i<2*d;i++)x[i]=R()*100;o[c++]=distance(x,d,0,1);} pr("distance",c,o);}
 if(!known_build((void*)distance)){fputs("another build: REMOVE_OVERLAP_ADDR does not hold\n",stderr);return 1;}
 // dense 13x13 laplacian-like
 int n=13; int I[400],J[400]; double V[400]; size_t nz=0; S=MATRIX_SEED; double W[13][13]={{0}};
 for(int i=0;i<n;i++)for(int j=0;j<i;j++)W[i][j]=W[j][i]=-R();
 for(int i=0;i<n;i++){double s=.5;for(int j=0;j<n;j++)if(j!=i)s-=W[i][j];W[i][i]=s;}
 for(int i=0;i<n;i++)for(int j=0;j<n;j++){I[nz]=i;J[nz]=j;V[nz++]=W[i][j];}
 SparseMatrix A=SparseMatrix_from_coordinate_arrays(nz,n,n,I,J,V,MATRIX_TYPE_REAL,sizeof(double));
 for(int i=0;i<2*n;i++)x[i]=R()*100; memset(y,0,sizeof y);
 SparseMatrix_multiply_dense(A,x,y,2); pr("mulDense",2*n,y);
 SparseMatrix B=SparseMatrix_multiply(A,A); pr("mul",n,(double*)B->a);
 SparseMatrix C=SparseMatrix_multiply3(A,A,A); pr("mul3",n,(double*)C->a);
 double rhs[26],x0[26]; for(int i=0;i<2*n;i++){x0[i]=R()*100;rhs[i]=R()*10;}
 double res=SparseMatrix_solve(A,2,x0,rhs,0.01,4); pr("solve",2*n,rhs); pr("residual",1,&res);
 void(*remove_overlap)(int,SparseMatrix,double*,double*,int,double,int,int,int*,SparseMatrix,int)=(void*)((char*)dlsym(h,"distance")-DISTANCE_ADDR+REMOVE_OVERLAP_ADDR);
 for(int d=2;d<=9;d+=7){ int m=2; S=OVERLAP_SEED; double sz[200]; memset(sz,0,sizeof sz);
  for(int i=0;i<m*d;i++)x[i]=R()*.3; for(int i=0;i<m;i++){sz[i*d]=.2+R()*.5;sz[i*d+1]=.2+R()*.3;}
  if(d==2)for(int k=0;k<d;k++)x[d+k]=x[k];
  nz=0;for(int i=0;i+1<m;i++){I[nz]=i;J[nz]=i+1;V[nz++]=1;I[nz]=i+1;J[nz]=i;V[nz++]=1;}
  SparseMatrix G=SparseMatrix_from_coordinate_arrays(nz,m,m,I,J,V,MATRIX_TYPE_REAL,sizeof(double));
  srand(1); remove_overlap(d,G,x,sz,1000,-4.,0,0,NULL,NULL,1); pr(d==2?"overlap2":"overlap9",m*d,x);}
 { double q[4]={0,0,.3,.4},sz[4]={.5,NAN,.5,.5}; int a[2]={0,1},b[2]={1,0}; double o[2]={1,1};
  SparseMatrix G=SparseMatrix_from_coordinate_arrays(2,2,2,a,b,o,MATRIX_TYPE_REAL,sizeof(double));
  srand(1); remove_overlap(2,G,q,sz,1,0.,0,0,NULL,NULL,0); pr("overlapNan",4,q);}
 printf("\"seeds\": {\"matrix\": %d, \"overlap\": %d}}\n",MATRIX_SEED,OVERLAP_SEED);}
