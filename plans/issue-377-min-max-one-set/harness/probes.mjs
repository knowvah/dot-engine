// SPDX-License-Identifier: EPL-2.0
// Port bundle against the carried oracle on this directory's probes and on the
// four hanging graphs of #376, -Kdot, stdout and stderr. Run from the repo root:
//   node plans/issue-377-min-max-one-set/harness/probes.mjs <bundle.mjs> [fmt,...=plain]
// plans/issue-377-min-max-one-set/batch-3/T3-gates-and-finish.md says how to build a bundle.
// Prints, per graph and format, the number of stdout lines that differ, whether stderr is the
// same, and native's stderr. A port render that reaches the cap prints CAPPED, one that throws
// prints THROW and the message. Exits 1 when anything differs, 2 when native or the port cannot
// start, or when either fails before it gives a result.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ORACLE_DOT_BIN, ORACLE_GVBINDIR } from '../../../test/corpus/oracle-paths.mjs';

const CAP_MS = 60_000;
const MAX_BUFFER = 1 << 28;
const SEP = '\n--stderr--\n';
const HERE = path.dirname(fileURLToPath(import.meta.url));
// Code review: the #376 hang directory is read with no existence check.
// Revisit if plans/issue-376-rankset-before-clusters moves or is pruned.
const DIRS = [path.join(HERE, 'probes'), path.join(HERE, '../../issue-376-rankset-before-clusters/harness/hang')];
const [bundle, fmtArg = 'plain'] = process.argv.slice(2);
if (bundle === undefined) {
  console.error('usage: probes.mjs <bundle.mjs> [fmt,...]');
  process.exit(2);
}

function run(cmd, args, env = {}) {
  const r = spawnSync(cmd, args, { encoding: 'latin1', maxBuffer: MAX_BUFFER, timeout: CAP_MS, env: { ...process.env, ...env } });
  if (r.error && r.error.code !== 'ETIMEDOUT') {
    console.error(`${cmd}: ${r.error.message}`);
    process.exit(2);
  }
  return r;
}

/** Stop: `who` gave no result on `file`. */
function fail(who, file, r) {
  const why = r.error ? `timed out after ${CAP_MS} ms` : `failed (${r.signal ?? r.status})`;
  console.error(`${who} ${why} on ${file}: ${r.stderr.trimEnd()}`);
  process.exit(2);
}

const lines = (s) => s.trimEnd().split('\n');

/** Lines that differ, by position. */
function lineDiff(a, b) {
  const [x, y] = [lines(a), lines(b)];
  let n = 0;
  for (let i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) n++;
  return n;
}

function compare(file, fmt) {
  const native = run(ORACLE_DOT_BIN, ['-Kdot', `-T${fmt}`, file], { GVBINDIR: ORACLE_GVBINDIR });
  if (native.status !== 0) fail('native', file, native);
  const port = run('node', ['test/tools/bd-job.ts', path.resolve(bundle), file, 'dot', fmt]);
  const i = port.stdout.lastIndexOf(SEP);
  const out = i < 0 ? port.stdout : port.stdout.slice(0, i);
  const err = i < 0 ? '' : port.stdout.slice(i + SEP.length);
  const capped = port.error !== undefined;
  if (!capped && (port.status !== 0 || i < 0)) fail('port', file, port);
  const n = lineDiff(native.stdout, out);
  const sameErr = native.stderr.trimEnd() === err.trimEnd();
  if (capped || n !== 0 || !sameErr) process.exitCode = 1;
  const diff = out.startsWith('THROW ') ? out : `stdout ${n}, stderr ${sameErr ? 'same' : 'DIFFERS'}`;
  const result = capped ? 'CAPPED' : diff;
  console.log(`${path.basename(file)} ${fmt}: ${result} | native: ${native.stderr.trimEnd() || '(silent)'}`);
}

for (const dir of DIRS) {
  for (const name of fs.readdirSync(dir).filter((f) => f.endsWith('.gv')).sort()) {
    for (const fmt of fmtArg.split(',')) compare(path.join(dir, name), fmt);
  }
}
