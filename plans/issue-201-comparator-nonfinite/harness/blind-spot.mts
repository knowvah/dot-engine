// SPDX-License-Identifier: EPL-2.0
// Planning probe for #201: six mutations of native 1221 output that keep the
// number count. Base: 5 of 6 pass (only inf->-inf is caught). After the fix
// every row must print pass false. Run from the repo root:
//   npx tsx plans/issue-201-comparator-nonfinite/harness/blind-spot.mts
import { readFileSync } from 'node:fs';
import { compareSvg } from '../../../test/golden/compare.ts';
import { compareXdot } from '../../../test/golden/compare-xdot.ts';
const D = 'plans/issue-201-comparator-nonfinite/harness/out';
const ns = readFileSync(D + '/1221.osage.svg', 'utf8');
const nx = readFileSync(D + '/1221.osage.xdot', 'utf8');
const cases: [string, string, string][] = [
  ['svg points emptied', ns.replace('points="inf,-inf inf,nan nan,nan nan,-inf inf,-inf"', 'points=""'), 'svg'],
  ['svg points nan->inf', ns.replace('inf,nan nan,nan', 'inf,inf nan,nan'), 'svg'],
  ['xdot _draw_ nan->5', nx.replace(/(p 4 [^"]*?)nan/, '$15'), 'xdot'],
  ['xdot _draw_ inf->-inf', nx.replace(/(p 4 )inf/, '$1-inf'), 'xdot'],
  ['xdot bb -> empty', nx.replace('bb="inf,inf,nan,nan"', 'bb=""'), 'xdot'],
  ['xdot bb nan->inf', nx.replace('bb="inf,inf,nan,nan"', 'bb="inf,inf,inf,inf"'), 'xdot'],
];
for (const [n, m, k] of cases) {
  const r = k === 'svg' ? compareSvg(m, ns, 'deterministic') : compareXdot(m, nx);
  console.log(n.padEnd(24), 'mutated', m !== (k==='svg'?ns:nx), 'pass', r.pass);
}
