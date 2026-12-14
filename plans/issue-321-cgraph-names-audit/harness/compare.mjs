// SPDX-License-Identifier: EPL-2.0
// Issue #321 (audit: cgraph id.c, imap.c, grammar.y; copied from #320): native vs one
// or two port bundles, several output formats, any engine.
//   [FMTS=svg,cmapx] [OUT=<dir>] node compare.mjs <base.mjs> [<head.mjs>] <in.gv...>
// The engine comes from the probe's file name, `<engine>-<name>.gv` (dot when
// the prefix is not an engine name), or from ENGINE for corpus paths.
// One TSV row per input and format:
//   id engine fmt native(ok|exitN|SIG) then per bundle: diff lines vs native
//   on stdout (0 = equal; a signal name when the port passed PORT_TIMEOUT_MS)
//   and err= / err≠.
// Exits 2, with no rows, when a bundle, an input, the oracle or the config8 of its
// plugin dir is missing.
// Each port render runs in its own process (module statics carry across
// renders). Oracle paths from oracle-paths.mjs (ADR-0003, ADR-0006); DOT_BIN and
// GVBINDIR override them, as in the corpus scripts.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ORACLE_DOT_BIN, defaultGvbindir } from '../../../test/corpus/oracle-paths.mjs';

const FMTS = (process.env.FMTS ?? 'svg,cmapx').split(',');
const ENGINES = ['dot', 'neato', 'fdp', 'sfdp', 'circo', 'twopi', 'osage', 'patchwork'];
const MAX_BUFFER = 1 << 28;
const NATIVE_TIMEOUT_MS = 120_000;
/** The port is slower than native; corpus 2621 passes 20 minutes. */
const PORT_TIMEOUT_MS = Number(process.env.PORT_TIMEOUT_MS ?? 1_200_000);
const DOT_BIN = process.env.DOT_BIN ?? ORACLE_DOT_BIN;
/** diff(1)'s two input files; made by the parent only, removed at exit. */
let SCRATCH = '';

function engineOf(file) {
  const pre = basename(file).split('-')[0];
  return ENGINES.includes(pre) ? pre : (process.env.ENGINE ?? 'dot');
}

async function renderChild(bundle, fmt, engine, file) {
  const mod = await import(pathToFileURL(bundle).href);
  const errs = [];
  mod.agseterrf((s) => { errs.push(s); return 0; });
  console.error = (...a) => { errs.push(`${a.join(' ')}\n`); };
  let out;
  try {
    out = mod.render(mod.parse(readFileSync(file, 'utf8')), fmt, { engine });
  } catch (e) {
    out = `PORT THREW: ${e?.stack ?? e}`;
  }
  process.stdout.write(JSON.stringify({ out, err: errs.join('') }));
}

function runPort(bundle, fmt, engine, file) {
  const r = spawnSync(
    process.execPath, [process.argv[1], '--child', bundle, fmt, engine, file],
    { encoding: 'utf8', maxBuffer: MAX_BUFFER, timeout: PORT_TIMEOUT_MS },
  );
  if (r.signal) return { out: `PORT KILLED: ${r.signal}`, err: '', signal: r.signal };
  if (r.status !== 0) return { out: `PORT FAILED: ${r.stderr}`, err: '' };
  try {
    return JSON.parse(r.stdout);
  } catch (e) {
    return { out: `PORT FAILED: bad child output (${e.message}): ${r.stdout.slice(0, 200)}`, err: '' };
  }
}

function runNative(fmt, engine, file) {
  const r = spawnSync(DOT_BIN, [`-K${engine}`, `-T${fmt}`, file], {
    encoding: 'utf8', maxBuffer: MAX_BUFFER, timeout: NATIVE_TIMEOUT_MS,
    env: { ...process.env, GVBINDIR: defaultGvbindir(engine) },
  });
  // A timeout sets r.error and r.signal, and is a row; with no signal, native did not start.
  if (r.error && !r.signal) throw r.error;
  const status = r.signal ? r.signal : r.status === 0 ? 'ok' : `exit${r.status}`;
  return { out: r.stdout ?? '', err: r.stderr ?? '', status };
}

/** Changed lines (either side) between two texts, from diff(1). */
function diffLines(a, b) {
  if (a === b) return 0;
  const fa = join(SCRATCH, 'a');
  const fb = join(SCRATCH, 'b');
  writeFileSync(fa, a);
  writeFileSync(fb, b);
  const r = spawnSync('diff', [fa, fb], { encoding: 'utf8', maxBuffer: MAX_BUFFER });
  // diff exits 0 (same) or 1 (different); anything else is trouble.
  if (r.error || (r.status !== 0 && r.status !== 1)) {
    throw new Error(`diff failed: ${r.error?.message ?? r.stderr}`);
  }
  return r.stdout.split('\n').filter((l) => l.startsWith('<') || l.startsWith('>')).length;
}

/**
 * svg only: drop the generator comment's two lines and collapse whitespace in
 * the `<svg …>` open tag (the port wraps it differently; accepted header
 * difference, not this mission's).
 */
function normalise(fmt, text) {
  if (fmt === 'json' || fmt === 'json0') {
    // Whitespace, number spelling (0.000 vs 0) and key order differ outside
    // this mission; compare values with sorted keys.
    const sortKeys = (v) => (Array.isArray(v) ? v.map(sortKeys)
      : v && typeof v === 'object'
        ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])]))
        : v);
    // Unparsable text (inf/nan tokens, a port failure) is compared raw, tagged
    // so a one-sided failure shows as a diff line.
    try { return JSON.stringify(sortKeys(JSON.parse(text)), null, 1); } catch { return `UNPARSABLE JSON\n${text}`; }
  }
  if (fmt !== 'svg') return text;
  // Code review: normalise() drops every svg line ending " -->", not only the
  // Generated line, so comment-text diffs are invisible to this harness.
  // Revisit if a comment's content (Title, node names) becomes a conformance
  // target.
  return text
    .split('\n')
    .filter((l) => !/^<!-- Generated| -->$/.test(l))
    .join('\n')
    .replace(/<svg\b[^>]*>/, (tag) => tag.replace(/\s+/g, ' '));
}

function save(dir, stem, res) {
  writeFileSync(join(dir, `${stem}.out`), res.out);
  writeFileSync(join(dir, `${stem}.err`), res.err);
}

async function main() {
  const args = process.argv.slice(2);
  if (args[0] === '--child') return renderChild(args[1], args[2], args[3], args[4]);
  const bundles = args.filter((a) => a.endsWith('.mjs'));
  const inputs = args.filter((a) => !a.endsWith('.mjs'));
  const configs = new Set(inputs.map((f) => `${defaultGvbindir(engineOf(f))}/config8`));
  const missing = [...bundles, ...inputs, DOT_BIN, ...configs].filter((f) => !existsSync(f));
  if (bundles.length === 0) missing.push('<base.mjs>: the first argument ends in .mjs');
  if (missing.length > 0) {
    console.error(`missing: ${missing.join(', ')} (config8: run GVBINDIR=<dir> <dot> -c)`);
    process.exit(2);
  }
  if (process.env.OUT) mkdirSync(process.env.OUT, { recursive: true });
  SCRATCH = mkdtempSync(join(tmpdir(), 'cmp321-'));
  try {
    compareAll(bundles, inputs);
  } finally {
    rmSync(SCRATCH, { recursive: true, force: true });
  }
}

function compareAll(bundles, inputs) {
  for (const file of inputs) {
    const id = basename(file).replace(/\.(gv|dot)$/, '');
    const engine = engineOf(file);
    for (const fmt of FMTS) {
      const nat = runNative(fmt, engine, file);
      const cols = [id, engine, fmt, nat.status];
      for (const [i, b] of bundles.entries()) {
        const p = runPort(b, fmt, engine, file);
        const d = diffLines(normalise(fmt, nat.out), normalise(fmt, p.out));
        cols.push(p.signal ?? String(d), p.err === nat.err ? 'err=' : 'err≠');
        if (process.env.OUT) save(process.env.OUT, `${id}.${fmt}.${i === 0 ? 'base' : 'head'}`, p);
      }
      if (process.env.OUT) save(process.env.OUT, `${id}.${fmt}.native`, nat);
      console.log(cols.join('\t'));
    }
  }
}

await main();
