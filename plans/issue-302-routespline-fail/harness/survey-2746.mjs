// SPDX-License-Identifier: EPL-2.0
//
// Issue #302, T3 (gate 6): the comparison for the reach set, which is one id
// on one engine (`2746` on `dot`; reach-head.md). Native carried 16.1.2 is a
// render skip there: exit 1 and no document on every format, so there is no
// document to hand the walkers' comparators. What can be compared is the exit
// status, whether a document came back, and stderr, on svg, xdot, -Tdot,
// plain, json and cmapx, for the base and the head of the port.
//
// (#301's classify.mjs compares documents and attributes native moves to
// 16.1.1; neither applies to an id with no native document, so this is a
// smaller script and not a copy.)
//
//   node plans/issue-302-routespline-fail/harness/survey-2746.mjs <baseRepo> <headRepo> <outDir>
//
// <baseRepo> and <headRepo> are checkouts with node_modules and the generated
// src/parser/dot.js. Renders run with cwd = the 16.1.2 tests dir, as the
// corpus walks run them. Writes <outDir>/survey-2746.json and the raw
// <fmt>.<who>.{out,err}. Reads only; never writes a registry.

import { spawnSync } from 'node:child_process';
import { mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ORACLE_CORPUS_ROOT,
  ORACLE_DOT_BIN,
  ORACLE_GVBINDIR,
} from '../../../test/corpus/oracle-paths.mjs';

const [baseRepo, headRepo, outDir] = process.argv.slice(2);
if (!baseRepo || !headRepo || !outDir) {
  process.stderr.write('usage: survey-2746.mjs <baseRepo> <headRepo> <outDir>\n');
  process.exit(2);
}
mkdirSync(outDir, { recursive: true });

const ID = '2746';
const ENGINE = 'dot';
const INPUT = `${ID}.dot`;
const NATIVE_TIMEOUT_MS = 60_000;
const PORT_TIMEOUT_MS = 180_000;
/** The port worker and its extra args, per format (as #301's classify.mjs). */
const RENDER_ONE = {
  svg: ['test/corpus/render-one.ts'],
  xdot: ['test/corpus/render-one-xdot.ts'],
  dot: ['test/corpus/render-one-dot.ts'],
  plain: ['test/corpus/render-one-plain.ts', 'plain'],
  json: ['test/corpus/render-one-json.ts'],
  cmapx: ['test/corpus/render-one-map.ts'],
};
const FORMATS = Object.keys(RENDER_ONE);
/**
 * Renders one port worker run makes. render-one-map.ts renders cmapx and then
 * imap in one process, so its stderr is one render's lines twice; native is
 * run once per format.
 */
const PORT_RENDERS = { svg: 1, xdot: 1, dot: 1, plain: 1, json: 1, cmapx: 2 };
const RENDER_ERROR_MARKER = '__RENDER_ERROR__';

/** stderr lines with the input's name taken out of the lexer warning. */
function stderrLines(text) {
  return text
    .split('\n')
    .filter((l) => l !== '')
    .map((l) => l.replace(/ in line (\d+) of .* splits into two tokens$/, ' in line $1 of <input> splits into two tokens'));
}

function native(fmt) {
  const r = spawnSync(ORACLE_DOT_BIN, [`-K${ENGINE}`, `-T${fmt}`, INPUT], {
    cwd: ORACLE_CORPUS_ROOT,
    env: { ...process.env, GVBINDIR: ORACLE_GVBINDIR },
    timeout: NATIVE_TIMEOUT_MS,
    maxBuffer: 1 << 28,
  });
  return { exit: r.status, out: r.stdout, err: r.stderr.toString('utf8') };
}

function port(repo, fmt) {
  const real = realpathSync(repo);
  const [worker, ...extra] = RENDER_ONE[fmt];
  const r = spawnSync(
    join(real, 'node_modules/.bin/tsx'),
    [join(real, worker), join(ORACLE_CORPUS_ROOT, INPUT), ENGINE, ...extra],
    { cwd: ORACLE_CORPUS_ROOT, timeout: PORT_TIMEOUT_MS, maxBuffer: 1 << 28 },
  );
  return { exit: r.status, out: r.stdout, err: r.stderr.toString('utf8') };
}

function row(fmt, who, r, nativeLines) {
  writeFileSync(join(outDir, `${fmt}.${who}.out`), r.out);
  writeFileSync(join(outDir, `${fmt}.${who}.err`), r.err);
  const threw = r.err.split('\n').find((l) => l.startsWith(RENDER_ERROR_MARKER)) ?? null;
  // A throw's stack follows its marker line; neither is the library's stderr.
  const lines = threw === null ? stderrLines(r.err) : stderrLines(r.err.slice(0, r.err.indexOf(RENDER_ERROR_MARKER)));
  return {
    fmt,
    who,
    exit: r.exit,
    bytes: r.out.length,
    threw: threw === null ? null : threw.slice(RENDER_ERROR_MARKER.length + 1),
    stderr: lines,
    stderrEqualsNative: nativeLines === null ? null : JSON.stringify(lines) === JSON.stringify(nativeLines),
  };
}

const rows = [];
for (const fmt of FORMATS) {
  const n = native(fmt);
  const nativeLines = stderrLines(n.err);
  rows.push(row(fmt, 'native', n, null));
  const expected = Array.from({ length: PORT_RENDERS[fmt] }, () => nativeLines).flat();
  rows.push(row(fmt, 'base', port(baseRepo, fmt), expected));
  rows.push(row(fmt, 'head', port(headRepo, fmt), expected));
}
writeFileSync(join(outDir, 'survey-2746.json'), `${JSON.stringify(rows, null, 2)}\n`);
for (const r of rows) {
  process.stdout.write(
    `${r.fmt}\t${r.who}\texit=${r.exit}\tbytes=${r.bytes}\tthrew=${r.threw ?? '-'}\tstderr=${r.stderrEqualsNative ?? JSON.stringify(r.stderr)}\n`,
  );
}
