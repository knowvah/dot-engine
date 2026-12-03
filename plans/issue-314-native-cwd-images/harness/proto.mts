// SPDX-License-Identifier: EPL-2.0
// Planning prototype (#314): port with a fixed-size sizer vs native run from
// the corpus root. Run from the worktree root: npx tsx <this file> <paths...>.
// Sizes are hand-copied from the image files; T2 replaces them with readers.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { renderSvg, setImageSizer } from '../../../src/index.ts';
import { compareSvg } from '../../../test/golden/compare.ts';
const T = '/Users/scottseely/git/graphviz-16.1.2/tests';
const DOT = '/Users/scottseely/git/sseely/graphviz-carried-1612/build/cmd/dot/dot';
const sizes: Record<string, { w: number; h: number }> = {
  'EDA.svg': { w: 425, h: 413 }, 'EDA_1.svg': { w: 425, h: 413 }, 'EDA_2.svg': { w: 425, h: 413 },
  '2636.svg': { w: 100, h: 100 }, '2636_1.svg': { w: 100, h: 100 }, '2636_2.svg': { w: 10, h: 10 },
  'usershape.svg': { w: 62, h: 44 }, '1879.png': { w: 10, h: 10 }, '2821.png': { w: 1, h: 1 },
  '2619.jpg': { w: 1, h: 1 }, 'imagepath_test/image_dir/image.jpg': { w: 1058, h: 794 }, 'graphs/jcr.gif': { w: 100, h: 97 },
  // graphs/nul_val.gv: imagepath="imagepath_test/imagepath_dir/"; the port asks for the raw name
  'image.jpg': { w: 1058, h: 794 },
};
const asked = new Set<string>();
setImageSizer((s) => { asked.add(s); return sizes[s] ?? null; });
const ids = process.argv.slice(2);
for (const p of ids) {
  asked.clear();
  let nat = '', port = '', err = '';
  try { nat = execFileSync(DOT, ['-Tsvg', p], { cwd: T, env: { ...process.env, GVBINDIR: '/tmp/ghl1612-carried' }, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }).toString(); } catch (e: any) { nat = e.stdout?.toString() ?? ''; }
  try { port = renderSvg(readFileSync(`${T}/${p}`, 'utf8'), 'dot'); } catch (e: any) { err = String(e.message).split('\n')[0]; }
  const tag = p.replace(/[\/.]/g, '_');
  writeFileSync(`${process.env.TMPDIR}/${tag}.native.svg`, nat); writeFileSync(`${process.env.TMPDIR}/${tag}.port.svg`, port);
  if (err) { console.log(p, 'PORT-ERR', err, [...asked]); continue; }
  const c: any = compareSvg(port, nat, 'deterministic');
  const diffs = c.diffs ?? c;
  console.log(p, 'match=', c.match ?? c.ok, 'ndiffs=', Array.isArray(diffs) ? diffs.length : '?', 'asked=', [...asked], Array.isArray(diffs) ? JSON.stringify(diffs.slice(0, 3)).slice(0, 300) : '');
}
