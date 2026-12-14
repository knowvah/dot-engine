// SPDX-License-Identifier: EPL-2.0
// The carried oracle (run now) against a port bundle on harness/probes/*.gv:
// svg, xdot and json, stdout and stderr. Bytes that are not valid UTF-8 are
// taken out of native's output first: they are the partial characters the
// ruling on #330 drops. The port's output is compared as it is, so a port that
// kept them fails. svg is compared without its header comment and line breaks,
// json by value. Exits 1 when a job differs, and throws when a side does not run.
// Usage: node compare-probes.mjs <bundle.mjs>
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { ORACLE_DOT_BIN, ORACLE_GVBINDIR } from '../../../test/corpus/oracle-paths.mjs';

const H = fileURLToPath(new URL('.', import.meta.url));
const MARK = '\n--stderr--\n';
const JOB = fileURLToPath(new URL('../../../test/tools/bd-job.ts', import.meta.url));
const PROBE_COUNT = 12;
/**
 * Native warns about the style `bold` + one byte of 中 (the byte is taken out
 * here); the port reads `bold` and prints nothing (A16).
 */
const NATIVE_ONLY_STDERR = new Map([
  ['cut-style', 'Warning: gvrender_set_style: unsupported style bold - ignoring'],
]);
if (!process.argv[2]) throw new Error('usage: compare-probes.mjs <bundle.mjs>');
const bundle = resolve(process.argv[2]);

/** One well-formed UTF-8 sequence, over bytes read as latin1. */
const SEQUENCE = new RegExp([
  '[\\x00-\\x7f]', '[\\xc2-\\xdf][\\x80-\\xbf]',
  '\\xe0[\\xa0-\\xbf][\\x80-\\xbf]', '[\\xe1-\\xec\\xee\\xef][\\x80-\\xbf]{2}', '\\xed[\\x80-\\x9f][\\x80-\\xbf]',
  '\\xf0[\\x90-\\xbf][\\x80-\\xbf]{2}', '[\\xf1-\\xf3][\\x80-\\xbf]{3}', '\\xf4[\\x80-\\x8f][\\x80-\\xbf]{2}',
].join('|'), 'g');
/** Native's bytes as text, without those that are part of no character. */
const nativeText = (buf) =>
  Buffer.from((buf.toString('latin1').match(SEQUENCE) ?? []).join(''), 'latin1').toString('utf8');
const svg = (s) => s.replace(/<!-- Generated[\s\S]*?-->/, '').replace(/\s*\n\s*/g, '\n').replaceAll('>\n<', '><').replaceAll('\n', ' ').trim();
const lines = (s) => s.split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
function same(format, a, b) {
  if (format === 'svg') return svg(a) === svg(b);
  if (format === 'json') {
    try { return isDeepStrictEqual(JSON.parse(a), JSON.parse(b)); } catch { return false; }
  }
  return a.trimEnd() === b.trimEnd();
}

/** stdout and stderr of one native render. */
function runNative(file, format) {
  const r = spawnSync(ORACLE_DOT_BIN, [`-T${format}`, file], { env: { ...process.env, GVBINDIR: ORACLE_GVBINDIR } });
  if (r.status !== 0 || r.stdout.length === 0) {
    throw new Error(`native ${file} ${format}: ${r.error?.message ?? r.signal ?? r.status}\n${r.stderr ?? ''}`);
  }
  return [nativeText(r.stdout), lines(nativeText(r.stderr))];
}

/** stdout and stderr of one port render. */
function runPort(file, format) {
  const r = spawnSync('node', [JOB, bundle, file, 'dot', format]);
  const [out, err] = r.status === 0 ? r.stdout.toString('utf8').split(MARK) : [];
  if (err === undefined || out.startsWith('THROW ')) {
    throw new Error(`port ${file} ${format}: ${r.error?.message ?? r.signal ?? r.status} ${out ?? ''}\n${r.stderr ?? ''}`);
  }
  return [out, lines(err)];
}

let failed = 0;
let total = 0;
const probes = readdirSync(join(H, 'probes')).sort();
if (probes.length !== PROBE_COUNT) throw new Error(`${probes.length} probes, not ${PROBE_COUNT}`);
for (const f of probes) {
  const probe = f.replace(/\.gv$/, '');
  const file = join(H, 'probes', f);
  for (const format of ['svg', 'xdot', 'json']) {
    const [nOut, nErr] = runNative(file, format);
    const [out, err] = runPort(file, format);
    const okOut = same(format, nOut, out);
    const sameErr = nErr === err;
    const only = NATIVE_ONLY_STDERR.get(probe);
    const okErr = only === undefined ? sameErr : err === '' && nErr.split('\n').every((l) => l === only);
    const ok = okOut && okErr;
    total++;
    if (!ok) failed++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${probe} ${format} out=${okOut ? 'same' : 'differs'} stderr=${sameErr ? 'same' : 'differs'}`);
    if (!sameErr) console.log(`     native: ${nErr}\n     port:   ${err}`);
  }
}
console.log(`${total - failed}/${total} pass`);
process.exit(failed === 0 ? 0 : 1);
