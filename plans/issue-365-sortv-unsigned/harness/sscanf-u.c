// SPDX-License-Identifier: EPL-2.0
// sscanf("%u") on the inputs of ../decisions.md#measured-sscanf-u. macOS: cc -o $TMPDIR/u sscanf-u.c && $TMPDIR/u
// glibc: docker run --rm --network none -v "$PWD":/w:ro graphviz-ci:ubuntu-24.04 sh -c 'cc -o /tmp/u /w/sscanf-u.c && /tmp/u'
#include <stdio.h>
#include <string.h>
static void table(void){
  static char z[700], o[700], zz[700];
  memset(z,'0',600); z[600]='5'; z[601]=0;
  memset(o,'1',600); o[600]=0;
  memset(zz,'0',511); zz[511]='7'; zz[512]='8'; zz[513]=0;
  const char *in[]={"-1","-2","4294967296","4294967295","4294967303","18446744073709551615","18446744073709551616","-18446744073709551615","-18446744073709551616","-4294967296"," 7","+7","7x","x","","-","+","0x10"," \t\n-3","- 3","1e3","3.9",z,o,zz,"00000000000000000000000000004294967297"," \t\n","-99999999999999999999999999","\v\f\r5"};
  for(size_t i=0;i<sizeof in/sizeof *in;i++){unsigned v=12345;int r=sscanf(in[i],"%u",&v);
    printf("%-24.24s len=%zu r=%2d v=%u\n", in[i], strlen(in[i]), r, v);}
}
static void t(const char *label, const char *s){unsigned v=12345;int r=sscanf(s,"%u",&v);printf("%-28s len=%zu r=%d v=%u\n",label,strlen(s),r,v);}
static void caps(void){ static char b[2000]; char *p;
  p=b; *p++='-'; memset(p,'0',510); p+=510; strcpy(p,"12"); t("- 510z 12",b);
  p=b; *p++='+'; memset(p,'0',510); p+=510; strcpy(p,"12"); t("+ 510z 12",b);
  p=b; memset(p,' ',600); p+=600; strcpy(p,"5"); t("600sp 5",b);
  p=b; memset(p,' ',600); p+=600; memset(p,'0',511); p+=511; strcpy(p,"78"); t("600sp 511z 78",b);
  p=b; memset(p,'0',512); p+=512; strcpy(p,"9"); t("512z 9",b);
  p=b; memset(p,'1',510); p+=510; strcpy(p,"x"); t("510 ones x",b);
  p=b; memset(p,'0',505); p+=505; strcpy(p,"4294967297"); t("505z 4294967297",b);
  p=b; memset(p,'0',502); p+=502; strcpy(p,"4294967297"); t("502z 4294967297",b);
}
int main(void){ table(); caps(); return 0; }
