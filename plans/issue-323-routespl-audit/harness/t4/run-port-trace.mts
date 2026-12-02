import { readFileSync } from 'node:fs';
import { parse, render, agseterrf } from './src/index.js';
import { setRouteDump } from './src/common/splines-routespl.js';
const n = (x: number) => String(x);
setRouteDump((stage, t, h, pl: any) => {
  if (stage !== 'S1_INPUT') return;
  console.error(`T4 S1 ${t}->${h} boxn=${pl.nbox} start p=(${n(pl.start.p.x)},${n(pl.start.p.y)}) theta=${n(pl.start.theta)} constrained=${pl.start.constrained ? 1 : 0} end p=(${n(pl.end.p.x)},${n(pl.end.p.y)}) theta=${n(pl.end.theta)} constrained=${pl.end.constrained ? 1 : 0}`);
  pl.boxes.forEach((b: any, i: number) => console.error(`T4 S1 box ${i} (${n(b.ll.x)},${n(b.ll.y)},${n(b.ur.x)},${n(b.ur.y)})`));
});
agseterrf(() => 0);
const [file, fmt] = process.argv.slice(2);
process.stdout.write(render(parse(readFileSync(file, 'utf8')), fmt, { engine: 'dot' }) as string);
