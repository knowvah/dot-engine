// SPDX-License-Identifier: EPL-2.0
// Issue #204, T2 item 3: dotPosition's own net heap growth. Renders one file
// to SVG with dot from a tree copy that position-growth-marker.py has marked,
// and prints the post-GC heapUsed (two gc() calls) at each marker, in MiB
// (bytes / 2^20), then the SVG size.
//   node --expose-gc --import tsx <this> <tree-copy> <file.dot>
// Run it from the working tree (tsx comes from its node_modules); <tree-copy>
// is absolute. The first run after a copy reads about 1.2 MiB higher at both
// markers (cold tsx cache); the net is the same.
// Node-only planning harness; never imported by src/.
import { readFileSync } from 'node:fs';
const tree = process.argv[2]; const file = process.argv[3];
if (!tree || !file) throw new Error('usage: position-growth.mts <tree-copy> <file.dot>');
const gc = (globalThis as { gc?: () => void }).gc;
if (!gc) throw new Error('run with node --expose-gc');
const marks: string[] = [];
(globalThis as { __i204?: (n: string) => void }).__i204 = (n) => {
  gc(); gc();
  marks.push(`${n}: heapUsed=${(process.memoryUsage().heapUsed / 1048576).toFixed(1)} MiB`);
};
const { renderSvg } = await import(`${tree}/src/index.ts`);
const svg = renderSvg(readFileSync(file, 'utf8'), 'dot');
process.stdout.write(marks.join('\n') + `\nsvg bytes=${svg.length}\n`);
