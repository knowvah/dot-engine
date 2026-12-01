// SPDX-License-Identifier: EPL-2.0
// Issue #208 harness: render the repro, the "moves apart" probe (neato) and corpus 2556
// (sfdp) with a bundle, and compare each format with the native captures in ./native/.
//   node plans/issue-208-sgd-coincident-nan/harness/compare.mjs <bundle.mjs>
// One line per job, `<job> <engine> <format> <state>`:
//   SAME          stdout and stderr both equal native's;
//   DIFF <n> ...  <n> differing lines, then the first one on each side;
//   STDERR-DIFF   stdout is equal, the first stderr line of each side follows;
//   ERROR <msg>   the render, the normalization or a file read threw.
// svg and json are compared as norm.mjs prints them (svg without the generator comment and
// with the <svg> start tag on one line; json by value, bare inf/nan tokens included). The
// port's stderr is what it writes through console.warn / console.error during the render.
// Native's is ./native/<name>.<format>.stderr; a missing file means native wrote nothing,
// which is the case for all 18 jobs on the carried oracle (16.1.2).
// The last line is the tally. The exit code is 1 unless every job is SAME.
// Corpus 2556 is read from the oracle's corpus (test/corpus/oracle-paths.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ORACLE_CORPUS_ROOT } from '../../../test/corpus/oracle-paths.mjs';
import { norm } from './norm.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const FORMATS = ['plain', 'plain-ext', 'dot', 'xdot', 'svg', 'json'];
const JOBS = [
  { name: 'repro', engine: 'neato', file: path.join(here, 'repro.gv'), native: 'repro' },
  { name: 'probe-apart', engine: 'neato', file: path.join(here, 'probe-apart.gv'), native: 'probe-apart' },
  { name: '2556', engine: 'sfdp', file: path.join(ORACLE_CORPUS_ROOT, '2556.dot'), native: '2556.sfdp' },
];
/** Longest line excerpt printed for a difference. */
const EXCERPT = 100;

const DE = await import(pathToFileURL(path.resolve(process.argv[2] ?? '')).href);

/** Render with the bundle; `err` is what the port wrote to console.warn / console.error. */
function render(src, fmt, engine) {
  const lines = [];
  const saved = { warn: console.warn, error: console.error };
  console.warn = console.error = (...args) => { lines.push(args.join(' ')); };
  try {
    const out = fmt === 'svg' ? DE.renderSvg(src, engine) : DE.render(DE.parse(src), fmt, { engine });
    return { out, err: lines.join('\n') };
  } finally {
    console.warn = saved.warn;
    console.error = saved.error;
  }
}

/** Native's stdout capture and its stderr capture (absent: native wrote none). */
function native(job, fmt) {
  const base = path.join(here, 'native', `${job.native}.${fmt}`);
  const errFile = `${base}.stderr`;
  return { out: fs.readFileSync(base, 'utf8'), err: fs.existsSync(errFile) ? fs.readFileSync(errFile, 'utf8').trimEnd() : '' };
}

/** Count of differing lines, and the first differing line of each side. */
function lineDiff(a, b) {
  const x = a.split('\n');
  const y = b.split('\n');
  const shared = Math.min(x.length, y.length);
  let n = Math.abs(x.length - y.length);
  let first = n > 0 ? shared : -1;
  for (let i = shared - 1; i >= 0; i--) if (x[i] !== y[i]) { n++; first = i; }
  return { n, first, port: x[first], native: y[first] };
}

const excerpt = (line) => (line === undefined ? '<no line>' : JSON.stringify(line.slice(0, EXCERPT)));

/** The state column of one job. */
function compare(job, fmt, src) {
  const nat = native(job, fmt);
  const port = render(src, fmt, job.engine);
  const d = lineDiff(norm(fmt, port.out), norm(fmt, nat.out));
  if (d.n > 0) return `DIFF ${d.n} first at line ${d.first + 1}: port ${excerpt(d.port)} native ${excerpt(d.native)}`;
  if (port.err.trimEnd() !== nat.err) {
    return `STDERR-DIFF port ${excerpt(port.err.split('\n')[0])} native ${excerpt(nat.err.split('\n')[0])}`;
  }
  return 'SAME';
}

let total = 0;
let same = 0;
for (const job of JOBS) {
  for (const fmt of FORMATS) {
    let state;
    try {
      state = compare(job, fmt, fs.readFileSync(job.file, 'utf8'));
    } catch (e) {
      state = `ERROR ${e.message}`;
    }
    total++;
    if (state === 'SAME') same++;
    console.log(`${job.name} ${job.engine} ${fmt} ${state}`);
  }
}
console.log(`${same} of ${total} jobs SAME`);
if (same !== total) process.exitCode = 1;
