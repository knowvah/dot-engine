// SPDX-License-Identifier: EPL-2.0
// Gate 5 follow-up: compare every job the smoke bytediff reports as changed
// with the carried oracle.
//   node plans/issue-207-byte-input/harness/gate5-native.mjs <bytediff.json> <out.json>
// For each changed job: is head byte-equal to native; the diff-line counts
// against native on base and head; and the native lines that matched on base
// and do not match on head ("lost"). Lines are bytes (Latin-1 text).
// A job whose native run did not finish (spawn error, signal, timeout) gets a
// `native-failed` row and no comparison, and the script exits 1 at the end.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ORACLE_CORPUS_ROOT, ORACLE_DOT_BIN, defaultGvbindir } from '../../../test/corpus/oracle-paths.mjs';

const [reportFile = '', outFile = ''] = process.argv.slice(2);
const dir = `${reportFile}.d`;
const manifest = JSON.parse(fs.readFileSync('test/corpus/corpus-manifest.json', 'utf8'));
const STDERR_MARK = '\n--stderr--\n';

/** The job's output and its captured console lines. */
function split(file) {
  const text = fs.readFileSync(file).toString('latin1');
  const at = text.lastIndexOf(STDERR_MARK);
  return { out: text.slice(0, at), err: text.slice(at + STDERR_MARK.length) };
}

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

/** Why the native run gave no output to compare, or null. A non-zero exit still prints. */
function nativeFailure(nat) {
  if (nat.error) return `did not run: ${nat.error.message}`;
  if (nat.signal) return `killed by ${nat.signal}`;
  return null;
}

const rows = [];
let nativeFailed = 0;
for (const line of fs.readFileSync(path.join(dir, 'index.txt'), 'utf8').trim().split('\n')) {
  const [n, key] = line.split(' ');
  const [id, engine, format] = key.split('|');
  const entry = manifest.find((x) => x.id === id);
  if (entry === undefined) throw new Error(`${key}: no corpus id ${id} in the manifest`);
  const file = path.resolve(ORACLE_CORPUS_ROOT, entry.path);
  const nat = spawnSync(ORACLE_DOT_BIN, ['-K', engine, `-T${format}`, file], {
    env: { ...process.env, GVBINDIR: defaultGvbindir(engine) }, encoding: 'buffer', timeout: 180_000, maxBuffer: 1 << 30,
  });
  const why = nativeFailure(nat);
  if (why !== null) {
    nativeFailed++;
    rows.push({ key, nativeFailed: why });
    console.log(`${key}: native-failed (${why})`);
    continue;
  }
  const native = nat.stdout.toString('latin1');
  const base = split(path.join(dir, `${n}.a.txt`));
  const head = split(path.join(dir, `${n}.b.txt`));
  const cb = compare(native, base.out);
  const ch = compare(native, head.out);
  const lost = [...cb.keep].filter((i) => !ch.keep.has(i));
  rows.push({
    key, nativeExit: nat.status,
    headEqualsNative: head.out === native, baseEqualsNative: base.out === native,
    baseDiffLines: cb.diffLines, headDiffLines: ch.diffLines, lost: lost.length,
    lostSample: lost.slice(0, 3).map((i) => native.split('\n')[i].slice(0, 200)),
    outputChanged: base.out !== head.out, stderrChanged: base.err !== head.err,
    stderr: { native: nat.stderr.toString('latin1').trim().split('\n'), base: base.err.split('\n'), head: head.err.split('\n') },
  });
  const r = rows[rows.length - 1];
  console.log(`${key}: head==native ${r.headEqualsNative} diff-lines base ${r.baseDiffLines} head ${r.headDiffLines} lost ${r.lost} out-changed ${r.outputChanged} stderr-changed ${r.stderrChanged}`);
}
fs.writeFileSync(outFile, `${JSON.stringify(rows, null, 1)}\n`);
if (nativeFailed > 0) {
  console.error(`${nativeFailed} native run(s) failed: those rows are not compared`);
  process.exit(1);
}
