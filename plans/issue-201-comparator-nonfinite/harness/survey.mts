// SPDX-License-Identifier: EPL-2.0
// Gate 6 table for #201 (driven by survey.sh): the base and head verdicts of
// the svg, xdot and json comparators on one port/native pair per row, with
// the walkers' tolerances (0.5 for sfdp, 0.01 for osage).
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

interface Result { pass: boolean; diffs: { path: string }[] }
interface Comparators {
  compareSvg(a: string, b: string, cls: string, tol?: number): Result;
  compareXdot(a: string, b: string, tol?: number): Result;
  compareJson(a: string, b: string, tol?: number): Result;
}

async function load(root: string): Promise<Comparators> {
  const at = (f: string): string => pathToFileURL(join(root, 'test/golden', f)).href;
  const svg = await import(at('compare.ts'));
  const xdot = await import(at('compare-xdot.ts'));
  const json = await import(at('compare-json.ts'));
  return { compareSvg: svg.compareSvg, compareXdot: xdot.compareXdot, compareJson: json.compareJson };
}

function run(c: Comparators, fmt: string, port: string, native: string, tol: number): Result {
  if (fmt === 'svg') return c.compareSvg(port, native, 'deterministic', tol);
  if (fmt === 'xdot') return c.compareXdot(port, native, tol);
  return c.compareJson(port, native, tol);
}

const W = process.argv[2];
const base = await load(join(W, 'base'));
const head = await load(process.cwd());
const ROWS: [string, string][] = [['osage', '1221'], ['osage', '1332'], ['osage', '2721'], ['sfdp', '2556']];
console.log('| Engine | Id | Format | Bytes equal | Base | Head | Head paths not on base |');
console.log('|---|---|---|---|---|---|---|');
for (const [engine, id] of ROWS) {
  const tol = engine === 'sfdp' ? 0.5 : 0.01;
  for (const fmt of ['svg', 'xdot', 'json']) {
    const port = readFileSync(join(W, 'out', `${id}.${engine}.port.${fmt}`), 'utf8');
    const native = readFileSync(join(W, 'out', `${id}.${engine}.native.${fmt}`), 'utf8');
    const b = run(base, fmt, port, native, tol);
    const h = run(head, fmt, port, native, tol);
    const seen = new Set(b.diffs.map((d) => d.path));
    const added = h.diffs.map((d) => d.path).filter((p) => !seen.has(p));
    const cell = (r: Result): string => (r.pass ? 'pass' : `fail, ${r.diffs.length} diffs`);
    console.log(`| ${engine} | ${id} | ${fmt} | ${port === native} | ${cell(b)} | ${cell(h)} | ${added.join(' ')} |`);
  }
}
