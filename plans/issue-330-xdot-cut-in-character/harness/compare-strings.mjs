// SPDX-License-Identifier: EPL-2.0
// libxdot against the port, line by line. A line passes when the op count, the
// error flag and every string are equal, where a native string that ends inside
// a UTF-8 sequence is read without the bytes of that partial character (the
// maintainer's ruling on #330). Exits 1 when a line fails.
// Usage (repo root):
//   node compare-strings.mjs cases [src-dir]        harness/cases.txt
//   node compare-strings.mjs fuzz <n> [src-dir]     n generated lines (fixed seed)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const H = fileURLToPath(new URL('.', import.meta.url));
const MAX_OUT = 1 << 28;

/**
 * `hex` without a trailing incomplete UTF-8 sequence. The unit test
 * (src/xdot/parse-string-bytes.test.ts) has its own copy, so that a mistake in
 * one does not hide in the other: change both when A16 changes.
 */
function dropPartial(hex) {
  const b = Buffer.from(hex, 'hex');
  let i = b.length - 1;
  while (i >= 0 && (b[i] & 0xc0) === 0x80) i--;
  if (i < 0 || b[i] < 0xc0) return hex;
  const need = b[i] < 0xe0 ? 2 : b[i] < 0xf0 ? 3 : 4;
  return b.length - i < need ? b.subarray(0, i).toString('hex') : hex;
}
const expected = (line) => line.replace(/(?<=[:,])[0-9a-f]+/g, dropPartial);

/** mulberry32: a seeded generator, so a run can be repeated. */
function rng(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generate(n) {
  const r = rng(330);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const body = (k) => Array.from({ length: k }, () =>
    pick(['a', 'ÿ', '中', '😀', '\\', '\\', ' ', '-', '#', 'c'])).join('');
  // The count is the true one (C's: bytes without escape prefixes), off by a few.
  const counted = (s) => {
    let c = 0;
    let esc = false;
    for (const b of Buffer.from(s)) {
      if (esc || b !== 0x5c) { esc = false; c++; } else esc = true;
    }
    return Math.max(1, c + pick([0, 0, 0, -1, -1, -2, -3, 1]));
  };
  const str = (s) => `${counted(s)} -${s}`;
  const stops = () => {
    const k = 1 + Math.floor(r() * 2);
    return `${k} ${Array.from({ length: k }, (_, i) => `${i} ${str(body(1 + Math.floor(r() * 3)))}`).join(' ')}`;
  };
  const color = () => pick([
    () => `#ff0000${body(Math.floor(r() * 2))}`, () => `red${body(1)}`,
    () => `[0 0 1 1 ${stops()}${pick(['', ']'])}`, () => `(0 0 1 1 1 2 ${stops()}${pick(['', ')'])}`])();
  const op = () => pick([
    () => `T 1 2 0 5 ${str(body(1 + Math.floor(r() * 6)))}`,
    () => `${pick(['c', 'C'])} ${str(color())}`,
    () => `F 14 ${str(`Times${body(Math.floor(r() * 2))}`)}`,
    () => `S ${str(`bold${body(1)}`)}`,
    () => `I 0 0 9 9 ${str(`a.${body(1)}`)}`,
    () => 'P 3 0 0 10 0 0 10'])();
  return Array.from({ length: n }, () =>
    Array.from({ length: 1 + Math.floor(r() * 3) }, op).join(pick([' ', ' ', '']))).join('\n') + '\n';
}

const [mode, ...rest] = process.argv.slice(2);
if (mode !== 'cases' && mode !== 'fuzz') throw new Error('usage: compare-strings.mjs cases|fuzz <n> [src-dir]');
const count = mode === 'fuzz' ? Number(rest.shift()) : 0;
if (mode === 'fuzz' && !(Number.isInteger(count) && count > 0)) throw new Error('fuzz needs a count above 0');
const input = mode === 'cases' ? readFileSync(join(H, 'cases.txt'), 'utf8') : generate(count);
if (input.trim() === '') throw new Error('no input lines');
const src = rest[0] ? [rest[0]] : [];
const run = (cmd, args) => execFileSync(cmd, args, { input, encoding: 'utf8', maxBuffer: MAX_OUT }).trimEnd().split('\n');

/** libxdot's lines for `input`, from a build in a directory of its own. */
function runNative() {
  const dir = mkdtempSync(join(tmpdir(), 'x330-'));
  try {
    return run(execFileSync('bash', [join(H, 'build-native.sh'), dir], { encoding: 'utf8' }).trim(), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const n = runNative();
const p = run('npx', ['tsx', join(H, 'port-strings.mts'), ...src]);
const inputs = input.trimEnd().split('\n');
for (const [side, out] of [['native', n], ['port', p]]) {
  if (out.length !== inputs.length) throw new Error(`${side} printed ${out.length} lines for ${inputs.length} inputs`);
}
let failed = 0;
let cut = 0;
inputs.forEach((line, i) => {
  const want = expected(n[i]);
  if (want !== n[i]) cut++;
  if (want === p[i]) return;
  failed++;
  if (failed <= 20) console.log(`DIFF ${line}\n  native ${n[i]}\n  port   ${p[i]}`);
});
console.log(`${inputs.length - failed}/${inputs.length} pass (${cut} with a partial character dropped)`);
process.exit(failed === 0 ? 0 : 1);
