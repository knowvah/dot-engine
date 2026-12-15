// SPDX-License-Identifier: EPL-2.0
// Port bundle against the carried 16.1.3 oracle, fdp, -Tplain and -Tjson.
// Usage: node compare.mjs <bundle.mjs> <input>...
//   <bundle.mjs>: dist/index.js after `npm run build:js`, copied elsewhere.
// plain: line diff; json: structural diff (parsed, key order ignored).
// One child process per render (port statics carry across renders), run from
// the repo root this file sits in, so the caller's cwd does not matter.
// Prints "<input> <fmt> <n> diffs" per job, "ERROR <input> <fmt> <side>: <why>"
// for a native failure, a port throw or a timeout, and "TOTAL <n> diffs".
// Exit 0 when every job ran and matched, 1 on any diff or ERROR, 2 on a bad
// argument or a missing path.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ORACLE_DOT_BIN, ORACLE_GVBINDIR_ALL,
} from '../../../test/corpus/oracle-paths.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const BD_JOB = join(ROOT, 'test/tools/bd-job.ts');
const MAXBUF = 1 << 28;
const NATIVE_TIMEOUT_MS = 60000;
const PORT_TIMEOUT_MS = 300000;
const STDERR_MARK = '\n--stderr--';
const THROW_MARK = 'THROW ';

const [bundle, ...inputs] = process.argv.slice(2);
if (bundle === undefined || inputs.length === 0) {
  console.error('usage: node compare.mjs <bundle.mjs> <input>...');
  process.exit(2);
}
const missing = [bundle, ...inputs].filter((f) => !existsSync(f));
if (missing.length > 0) {
  console.error(`missing: ${missing.join(' ')}`);
  process.exit(2);
}
const bundleAbs = resolve(bundle);

/** Runs a child; returns stdout, or throws with the status and stderr tail. */
function run(cmd, args, opts) {
  const r = spawnSync(cmd, args, { maxBuffer: MAXBUF, ...opts });
  const why = r.error?.message
    ?? (r.signal === null ? `exit ${r.status}` : `signal ${r.signal}`);
  if (r.error !== undefined || r.status !== 0) {
    throw new Error(`${why}: ${String(r.stderr ?? '').trim().slice(-400)}`);
  }
  return r.stdout.toString();
}

function port(f, fmt) {
  const out = run('npx', ['--no-install', 'tsx', BD_JOB, bundleAbs, resolve(f),
    'fdp', fmt], { cwd: ROOT, timeout: PORT_TIMEOUT_MS }).split(STDERR_MARK)[0];
  if (out.startsWith(THROW_MARK)) throw new Error(out.trim());
  return out;
}

const native = (f, fmt) => run(ORACLE_DOT_BIN, ['-Kfdp', `-T${fmt}`, f], {
  env: { ...process.env, GVBINDIR: ORACLE_GVBINDIR_ALL },
  timeout: NATIVE_TIMEOUT_MS,
});

function lineDiffs(a, b) {
  const x = a.trimEnd().split('\n'), y = b.trimEnd().split('\n');
  let n = Math.abs(x.length - y.length);
  for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) n++;
  return n;
}
function jsonDiffs(a, b) {
  const kind = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);
  if (kind(a) !== kind(b)) return 1;
  if (a === null || typeof a !== 'object') return a === b ? 0 : 1;
  let n = 0;
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    n += jsonDiffs(a[k], b[k]);
  }
  return n;
}
function parseJson(side, text) {
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`${side} json: ${e.message}`);
  }
}

let total = 0;
let errors = 0;
for (const f of inputs) {
  for (const fmt of ['plain', 'json']) {
    let side = 'port';
    try {
      const p = port(f, fmt);
      side = 'native';
      const q = native(f, fmt);
      const n = fmt === 'json'
        ? jsonDiffs(parseJson('port', p), parseJson('native', q))
        : lineDiffs(p, q);
      total += n;
      console.log(`${f} ${fmt} ${n} diffs`);
    } catch (e) {
      errors++;
      console.log(`ERROR ${f} ${fmt} ${side}: ${e instanceof Error ? e.message : e}`);
    }
  }
}
console.log(`TOTAL ${total} diffs${errors > 0 ? `, ${errors} errors` : ''}`);
process.exit(total === 0 && errors === 0 ? 0 : 1);
