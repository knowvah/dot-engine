// SPDX-License-Identifier: EPL-2.0
// Native (carried oracle) vs two port bundles, -Kdot, one process per render:
//   node plans/issue-376-rankset-before-clusters/harness/rows.mjs <base.mjs> <head.mjs> <ids-file> [fmt,...]
// Run from the repo root. batch-3/T4-gates-and-finish.md, step 2, says how to build the two
// bundles. An id is a file stem in the corpus root's tests/ (quarantined ids
// work too). Prints per id and format: native exit status, then for base and head the number
// of differences against native in stdout and whether stderr has the same lines.
//   svg:  lines that differ from the first group on (the header names the generator)
//   json: parsed values that differ, by path (key order and layout of the text are ignored)
//   rest: lines that differ
// stderr: compared as a sorted list of lines, with the native input path replaced.
// A port job that reaches the cap prints CAPPED, one that dies prints FAILED. Exits 1 when the
// head differs anywhere (the expected cells are in the README, stop condition 2) and when an id
// has no file, 2 when a process cannot start or its output does not fit the buffer.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ORACLE_CORPUS_ROOT, ORACLE_DOT_BIN, ORACLE_GVBINDIR } from '../../../test/corpus/oracle-paths.mjs';

const CAP_MS = Number(process.env.ROWS_CAP_MS ?? 300_000);
const MAX_BUFFER = 1 << 28;
const SEP = '\n--stderr--\n';
const [base, head, idsFile, fmtArg] = process.argv.slice(2);
const formats = (fmtArg ?? 'svg,json,plain,cmapx,xdot,dot').split(',');
const ids = fs.readFileSync(idsFile, 'utf8').split('\n').map((l) => l.trim()).filter(Boolean);
const TIMED_OUT = 'ETIMEDOUT';
function run(cmd, args, env) {
  const r = spawnSync(cmd, args, { encoding: 'latin1', maxBuffer: MAX_BUFFER, timeout: CAP_MS, env: { ...process.env, ...env } });
  if (r.error && r.error.code !== TIMED_OUT) {
    console.error(`${cmd} ${args.join(' ')}: ${r.error.message}`);
    process.exit(2);
  }
  return r;
}

function port(bundle, file, fmt) {
  const r = run('node', ['test/tools/bd-job.ts', path.resolve(bundle), file, 'dot', fmt]);
  const i = r.stdout.lastIndexOf(SEP);
  const why = r.error?.code === TIMED_OUT ? 'CAPPED' : 'FAILED';
  return i < 0 ? { out: `${why} ${r.signal ?? r.status}`, err: r.stderr } : { out: r.stdout.slice(0, i), err: r.stdout.slice(i + SEP.length) };
}

// Code review: lines are compared by position, so one inserted line counts
// every later line too. Revisit if a count other than 0 is ever compared.
function lineDiff(a, b) {
  const x = a.trimEnd().split('\n');
  const y = b.trimEnd().split('\n');
  let n = Math.abs(x.length - y.length);
  for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) n++;
  return { n, at: [] };
}

function walk(a, b, at, out) {
  if (a !== null && b !== null && typeof a === 'object' && typeof b === 'object') {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) walk(a[k], b[k], `${at}/${k}`, out);
  } else if (a !== b) out.push(at);
}

function diff(fmt, native, got) {
  if (fmt === 'svg') {
    const body = (s) => (s.includes('<g id=') ? s.slice(s.indexOf('<g id=')) : s);
    return lineDiff(body(native), body(got));
  }
  if (fmt !== 'json') return lineDiff(native, got);
  try {
    const at = [];
    walk(JSON.parse(native), JSON.parse(got), '', at);
    return { n: at.length, at: at.slice(0, 3) };
  } catch (e) {
    return { n: -1, at: [String(e).slice(0, 60)] };
  }
}

const errLines = (s, file) => s.replaceAll(file, 'input').split('\n').filter(Boolean).sort().join('\n');

for (const id of ids) {
  const file = path.join(ORACLE_CORPUS_ROOT, `${id}.dot`);
  if (!fs.existsSync(file)) {
    console.log(id, 'no such file');
    process.exitCode = 1;
    continue;
  }
  for (const fmt of formats) {
    const n = run(ORACLE_DOT_BIN, ['-Kdot', `-T${fmt}`, file], { GVBINDIR: ORACLE_GVBINDIR });
    const cells = [['base', base], ['head', head]].map(([name, bundle]) => {
      const p = port(bundle, file, fmt);
      const d = diff(fmt, n.stdout, p.out);
      const err = errLines(p.err, file) === errLines(n.stderr, file) ? 'same' : 'DIFFERS';
      if (name === 'head' && (d.n !== 0 || err !== 'same')) process.exitCode = 1;
      return `${name} ${d.n}${d.at.length ? ` (${d.at.join(' ')})` : ''} stderr ${err}`;
    });
    console.log(`${id} ${fmt} rc ${n.status ?? n.signal} | ${cells.join(' | ')}`);
  }
}
