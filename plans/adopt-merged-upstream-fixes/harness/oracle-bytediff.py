# SPDX-License-Identifier: EPL-2.0
"""Compare two carried oracle builds over the corpus with -Tsvg.

A is the live build, B the side-by-side one (CARRIED_DIR and GVBINDIRs suffixed
-next). patchwork is left out: no carried patch touches code it runs. Writes
out.jsonl in the current directory: [engine, file, kind, old, new], where kind is
same, timeout (both past 60 s), timeout-one, unstable (a build varies over 4
runs) or CHANGED. stderr is hashed too, so a message that quotes the build
directory reads CHANGED; compare such rows again with the paths normalised.
"""
import hashlib, json, os, subprocess
from concurrent.futures import ThreadPoolExecutor
H=os.path.expanduser('~'); ROOT=H+'/git/graphviz-16.1.3/tests'; LIM=60
A=(H+'/git/sseely/graphviz-carried-1613/build/cmd/dot/dot','/tmp/ghl1613-carried'); B=(H+'/git/sseely/graphviz-carried-1613-next/build/cmd/dot/dot','/tmp/ghl1613-next')
files=sorted(os.path.relpath(os.path.join(r,f),ROOT) for r,_,fs in os.walk(ROOT) for f in fs if f.endswith(('.gv','.dot')))
def run(b,eng,f):
    env=dict(os.environ,GVBINDIR=b[1]+('' if eng=='dot' else '-all'))
    try: p=subprocess.run([b[0],'-K'+eng,'-Tsvg',f],cwd=ROOT,env=env,stdin=subprocess.DEVNULL,capture_output=True,timeout=LIM)
    except subprocess.TimeoutExpired: return 'timeout'
    return (p.returncode,hashlib.md5(p.stdout).hexdigest(),hashlib.md5(p.stderr).hexdigest())
def one(t):
    eng,f=t; a,b=run(A,eng,f),run(B,eng,f)
    if a=='timeout' or b=='timeout': return (eng,f,'timeout' if a==b else 'timeout-one',str(a),str(b))
    if a==b: return (eng,f,'same','','')
    aa=[a]+[run(A,eng,f) for _ in range(3)]; bb=[b]+[run(B,eng,f) for _ in range(3)]
    kind='unstable' if len(set(aa))>1 or len(set(bb))>1 else 'CHANGED'
    return (eng,f,kind,str(sorted(set(map(str,aa)))),str(sorted(set(map(str,bb)))))
with ThreadPoolExecutor(6) as ex, open('out.jsonl','w') as o:
    for r in ex.map(one,[(e,f) for e in ['neato','fdp','sfdp','circo','twopi','osage','dot'] for f in files]):
        o.write(json.dumps(r)+'\n'); o.flush()
