# SPDX-License-Identifier: EPL-2.0
# Issue #357, T2: add the same GVTS dump points as sfdp-spring-electrical-dump.diff
# to a COPY of the port's browser bundle (npm run build:js; dist/index.js), so
# no src/ file changes. GVTS_IT=<n> picks the iteration whose per-node force
# terms are dumped (default 29). SQPOW=1 replaces pow(dist, 2) by dist*dist.
#   python3 -I port-sfdp-dump.py <dist/index.js copy> <out.mjs>
import sys

src, out = sys.argv[1], sys.argv[2]
with open(src) as f:
    s = f.read()


def rep(a, b):
    global s
    if s.count(a) != 1:
        sys.exit(f'anchor not unique ({s.count(a)}): {a[:60]!r}')
    s = s.replace(a, b)


IT = 'Number(process.env.GVTS_IT ?? 29)'
rep('function multilevelSpringElectricalEmbedding(dim, A0, ctrl, labelSizes, x) {',
    'function gvtsDump(tag, n, dim, x) { for (let i = 0; i < n; i++) '
    'process.stderr.write(`GVTS ${tag} ${i} ${x.slice(i*dim, i*dim+dim).map(String).join(" ")}\\n`); }\n'
    'function multilevelSpringElectricalEmbedding(dim, A0, ctrl, labelSizes, x) {')
rep('''  for (; ; ) {
    embedLevel(dim, grid2.A, ctrl, xc);''', '''  for (; ; ) {
    gvtsDump("pre-embed", grid2.n, dim, xc);
    embedLevel(dim, grid2.A, ctrl, xc);
    gvtsDump("post-embed", grid2.n, dim, xc);''')
rep('  if (dim === 2) pcpRotate(n, dim, x);\n',
    '  gvtsDump("pre-rotate", n, dim, x);\n  if (dim === 2) pcpRotate(n, dim, x);\n'
    '  gvtsDump("post-rotate", n, dim, x);\n')
rep('''    step = updateStep(ctrl.adaptiveCooling, step, Fnorm, Fnorm0);
  } while (step > TOL && iter < ctrl.maxiter);''', '''    step = updateStep(ctrl.adaptiveCooling, step, Fnorm, Fnorm0);
    process.stderr.write(`GVTS iter ${iter} Fnorm=${Fnorm} step=${step}\\n`);
    gvtsDump(`it${iter}`, n, dim, x);
  } while (step > TOL && iter < ctrl.maxiter);''')
rep('''  do {
    iter++;
    const Fnorm0 = Fnorm;''', '''  do {
    iter++;
    globalThis.__it = iter;
    const Fnorm0 = Fnorm;''')
rep('''  const ctx = { A: A3, x, dim, n, fp, f: new Array(dim).fill(0) };
  const maxQtreeLevel = springIterate(''', '''  process.stderr.write(`GVTS params K=${fp.K} p=${fp.p} KP=${fp.KP} CRK=${fp.CRK} step=${ctrl.step}\\n`);
  gvtsDump("start", n, dim, x);
  const ctx = { A: A3, x, dim, n, fp, f: new Array(dim).fill(0) };
  const maxQtreeLevel = springIterate(''')
rep('''function repulsivePow(dist4, p) {
  return armPow(dist4, 1 - p);
}''', '''function repulsivePow(dist4, p) {
  const e = 1 - p;
  if (e === 2 && process.env.SQPOW) return dist4 * dist4;
  return armPow(dist4, e);
}''')
rep('    const dist4 = distanceCropped(x, dim, i, j);\n',
    '    const dist4 = distanceCropped(x, dim, i, j);\n'
    f'    if (globalThis.__it === {IT}) process.stderr.write(`GVTS pw ${{i}} ${{j}} ${{dist4}} ${{repulsivePow(dist4, fp.p)}}\\n`);\n')
rep('''  attractiveForce(ctx, i);
  if (qt !== null) repulsiveForceQT(ctx, qt, i, acc);
  else repulsiveForceDirect(ctx, i);
  return moveNode2(x, dim, i, f, step);''', f'''  attractiveForce(ctx, i);
  if (globalThis.__it === {IT}) process.stderr.write(`GVTS att ${{i}} ${{f[0]}} ${{f[1]}}\\n`);
  if (qt !== null) repulsiveForceQT(ctx, qt, i, acc);
  else repulsiveForceDirect(ctx, i);
  if (globalThis.__it === {IT}) process.stderr.write(`GVTS rep ${{i}} ${{f[0]}} ${{f[1]}}\\n`);
  const FF = moveNode2(x, dim, i, f, step);
  if (globalThis.__it === {IT}) process.stderr.write(`GVTS F ${{i}} ${{FF}}\\n`);
  return FF;''')
with open(out, 'w') as f:
    f.write(s)
