// SPDX-License-Identifier: EPL-2.0
// Gate 6 for #207: every reach id (harness/reach-ids.txt) on its manifest
// engine and six formats, rendered three ways and compared line by line with
// the carried oracle:
//   base   the corpus workers of the base tree (string input, the old decode)
//   head   the corpus workers of this tree (byte input, encodeBytes output)
//   native the carried oracle
//   node plans/issue-207-byte-input/harness/survey.mjs <base-tree> <out.json> [engines] [formats] [status]
// (from the repo root). engines: "manifest" (default) or a comma list; formats: a comma
// list (default all six); status: "all" (default) or "applicable". SURVEY_LANES jobs at once.
// Lines are compared as bytes (Latin-1 text, one character per byte). For each
// row: the diff-line count against native on base and on head (longest common
// subsequence), and the native lines that matched on base and no longer match
// on head, counted two ways: `lost` by the two alignments, and `lostByContent`
// by line text (how many copies of each native line each side holds). The
// alignment count can be nonzero by accident where a document repeats a line
// many times (json); the content count cannot. stderr is compared with the
// input's file name removed, and per render (the map worker renders twice).
// Each row records how its three runs ended (`native`, `base`, `head`): `ok`,
// `exit N`, `timeout` (killed at the cap) or `spawn failed`. A row whose port
// run was killed or never started is not a result; survey-table.mjs says so.
// Recorded stderr: the home directory is written `~`, and a list keeps its
// first 12 lines and a count of the rest; the verdicts carry the full counts.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ORACLE_CORPUS_ROOT, ORACLE_DOT_BIN, defaultGvbindir } from '../../../test/corpus/oracle-paths.mjs';

const [baseTree = '', outFile = '', enginesArg = 'manifest', formatsArg = '', statusArg = 'all'] = process.argv.slice(2);
const LANES = Number(process.env.SURVEY_LANES ?? 4);
const HERE = path.dirname(new URL(import.meta.url).pathname);
const REPO = path.resolve(HERE, '../../..');
const CAP_MS = 180_000;
const FORMATS = formatsArg === '' ? ['svg', 'dot', 'xdot', 'plain', 'json', 'cmapx'] : formatsArg.split(',');
const WORKER = { svg: 'render-one', dot: 'render-one-dot', xdot: 'render-one-xdot', plain: 'render-one-plain', json: 'render-one-json', cmapx: 'render-one-map' };
const CMAPX = '__CMAPX__\n';
const IMAP = '__IMAP__\n';

const manifest = JSON.parse(fs.readFileSync(path.join(REPO, 'test/corpus/corpus-manifest.json'), 'utf8'));
const ids = fs.readFileSync(path.join(HERE, 'reach-ids.txt'), 'utf8').trim().split('\n');

const lat = (b) => (b ?? Buffer.alloc(0)).toString('latin1');

function run(cmd, args, cwd, env) {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { cwd, env, detached: true });
    const out = [];
    const err = [];
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      try { process.kill(-child.pid, 'SIGKILL'); } catch { /* gone */ }
    }, CAP_MS);
    child.stdout.on('data', (d) => out.push(d));
    child.stderr.on('data', (d) => err.push(d));
    child.on('error', (e) => {
      clearTimeout(timer);
      resolve({ out: '', err: `spawn ${cmd}: ${e.message}`, status: -1, signal: null, timedOut: false, lateTimer: false });
    });
    child.on('close', (status, signal) => {
      clearTimeout(timer);
      // The compare of a large document is synchronous and can hold the event
      // loop past the cap. Timers run before exit events, so the timer then
      // fires for a child that has already exited by itself. Only a child the
      // kill reached (it reports SIGKILL) timed out; the other case is
      // recorded as `lateTimer` and is a finished run.
      const killed = timedOut && signal === 'SIGKILL';
      resolve({
        out: lat(Buffer.concat(out)), err: lat(Buffer.concat(err)), status, signal,
        timedOut: killed, lateTimer: timedOut && !killed,
      });
    });
  });
}

function native(file, engine, format) {
  return run(ORACLE_DOT_BIN, ['-K', engine, `-T${format}`, file], REPO, { ...process.env, GVBINDIR: defaultGvbindir(engine) });
}

async function port(tree, file, engine, format) {
  const r = await run('npx', ['tsx', `test/corpus/${WORKER[format]}.ts`, file, engine], tree, process.env);
  if (format === 'cmapx' && r.out.startsWith(CMAPX)) {
    const i = r.out.indexOf(IMAP);
    r.out = r.out.slice(CMAPX.length, i < 0 ? undefined : i);
  }
  return r;
}

/** Indices of `a`'s lines that take part in a longest common subsequence with `b`. */
function matched(a, b) {
  const n = a.length;
  const m = b.length;
  const w = m + 1;
  const t = new Uint32Array((n + 1) * w);
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      t[i * w + j] = a[i] === b[j] ? t[(i + 1) * w + j + 1] + 1 : Math.max(t[(i + 1) * w + j], t[i * w + j + 1]);
    }
  }
  const keep = new Set();
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { keep.add(i); i++; j++; } else if (t[(i + 1) * w + j] >= t[i * w + j + 1]) i++; else j++;
  }
  return keep;
}

function compare(nat, side) {
  const a = nat.split('\n');
  const b = side.split('\n');
  const keep = matched(a, b);
  return { keep, diffLines: a.length - keep.size + (b.length - keep.size) };
}

/** How many of native's lines (counted with multiplicity) `side` also holds, per line text. */
function contentMatches(nat, side) {
  const count = (lines) => {
    const m = new Map();
    for (const l of lines) m.set(l, (m.get(l) ?? 0) + 1);
    return m;
  };
  const n = count(nat.split('\n'));
  const s2 = count(side.split('\n'));
  const out = new Map();
  for (const [l, k] of n) out.set(l, Math.min(k, s2.get(l) ?? 0));
  return out;
}

/** Native lines base matched by content and head does not. */
function lostByContent(nat, base, head) {
  const b = contentMatches(nat, base);
  const h = contentMatches(nat, head);
  let lost = 0;
  for (const [l, k] of b) lost += Math.max(0, k - (h.get(l) ?? 0));
  return lost;
}

/** A stderr line without the input's path (native names the file, the workers say "input"). */
const AMBIGUITY = 'Warning: syntax ambiguity';
const SPLITS = ' splits into two tokens';
function noPath(l) {
  if (l.startsWith(AMBIGUITY) && l.endsWith(SPLITS)) {
    const at = l.lastIndexOf(' of ');
    return at < 0 ? l : `${l.slice(0, at)} of <input>${SPLITS}`;
  }
  if (!l.startsWith('Error: ')) return l;
  const at = l.indexOf(': syntax error');
  return at < 0 || l.slice(7, at).includes(' ') ? l : `Error${l.slice(at)}`;
}

/** One render's worth of the map worker's stderr (it renders cmapx, then imap). */
function perRender(lines, format) {
  if (format !== 'cmapx' || lines.length % 2 !== 0) return lines;
  const half = lines.length / 2;
  return lines.slice(0, half).join('\n') === lines.slice(half).join('\n') ? lines.slice(0, half) : lines;
}

function stderrVerdict(nat, side, format) {
  const n = nat.map(noPath);
  const s2 = perRender(side, format).map(noPath);
  return { equal: n.join('\n') === s2.join('\n'), nativeOnly: n.filter((l) => !s2.includes(l)), sideOnly: s2.filter((l) => !n.includes(l)) };
}

const SPAWN_FAILED = -1;
const state = (r) => {
  if (r.timedOut) return 'timeout';
  if (r.status === SPAWN_FAILED) return 'spawn failed';
  return r.status === 0 ? 'ok' : `exit ${r.status ?? r.signal}`;
};
/** The runs whose cap timer fired after the child had exited (see `run`). */
const lateTimers = (runs) => Object.keys(runs).filter((k) => runs[k].lateTimer);
const STDERR_KEEP = 12;
const HOME = os.homedir();
/** The lines a row records: the home directory as `~`, the first STDERR_KEEP, then a count of the rest. */
function recorded(lines) {
  const kept = lines.slice(0, STDERR_KEEP).map((l) => l.replaceAll(HOME, '~'));
  return lines.length > STDERR_KEEP ? [...kept, `… ${lines.length - STDERR_KEEP} more lines`] : kept;
}
/** A stderr verdict as recorded: the counts of every line, and the capped lists. */
const recordedVerdict = (v) => ({
  equal: v.equal, nativeOnlyCount: v.nativeOnly.length, sideOnlyCount: v.sideOnly.length,
  nativeOnly: recorded(v.nativeOnly), sideOnly: recorded(v.sideOnly),
});
/** stderr without the worker's stack trace lines, which native has no counterpart for. */
const errLines = (s) => s.split('\n').filter((l) => l !== '' && !/^\s+at /.test(l));

const jobs = [];
for (const id of ids) {
  const e = manifest.find((x) => x.id === id);
  if (statusArg === 'applicable' && e.status !== 'applicable') continue;
  const engines = enginesArg === 'manifest' ? [e.engine] : enginesArg.split(',');
  for (const engine of engines) for (const format of FORMATS) jobs.push({ e, engine, format });
}

async function survey({ e, engine, format }) {
  const file = path.resolve(ORACLE_CORPUS_ROOT, e.path);
  const [nat, base, head] = await Promise.all([
    native(file, engine, format), port(baseTree, file, engine, format), port(REPO, file, engine, format),
  ]);
  const cb = compare(nat.out, base.out);
  const ch = compare(nat.out, head.out);
  const lost = [...cb.keep].filter((i) => !ch.keep.has(i));
  const natLines = nat.out.split('\n');
  const r = {
    id: e.id, status: e.status, engine, format,
    native: state(nat), base: state(base), head: state(head),
    lateTimers: lateTimers({ native: nat, base, head }),
    nativeBytes: nat.out.length,
    baseEqual: base.out === nat.out, headEqual: head.out === nat.out,
    baseDiffLines: cb.diffLines, headDiffLines: ch.diffLines,
    lost: lost.length, lostSample: lost.slice(0, 5).map((i) => natLines[i].slice(0, 160)),
    lostByContent: lostByContent(nat.out, base.out, head.out),
    baseEqualsHead: base.out === head.out,
    stderr: { native: recorded(errLines(nat.err)), base: recorded(errLines(base.err)), head: recorded(errLines(head.err)) },
    baseStderr: recordedVerdict(stderrVerdict(errLines(nat.err), errLines(base.err), format)),
    headStderr: recordedVerdict(stderrVerdict(errLines(nat.err), errLines(head.err), format)),
  };
  console.error(`${e.id} ${engine} ${format}: native ${r.native} base ${r.baseDiffLines} head ${r.headDiffLines} lost ${r.lost}/${r.lostByContent} stderr ${r.headStderr.equal ? 'equal' : 'differs'}`);
  return r;
}

const rows = new Array(jobs.length);
let next = 0;
async function lane() {
  while (next < jobs.length) {
    const i = next++;
    rows[i] = await survey(jobs[i]);
  }
}
await Promise.all(Array.from({ length: LANES }, lane));
fs.writeFileSync(outFile, `${JSON.stringify(rows, null, 1)}\n`);
