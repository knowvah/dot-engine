// SPDX-License-Identifier: EPL-2.0
// Issue #318 (audit: agerrorf/agwarningf call sites): native vs one or two port
// bundles, stderr and stdout, any engine.
//   [FMT=dot] [OUT=<dir>] [SCOPE=<file>] node compare.mjs <base.mjs> [<head.mjs>] <in.gv...>
// The engine comes from the probe's file name, `<engine>-<name>.gv` (dot when
// the prefix is not an engine name), or from ENGINE for corpus paths.
// One TSV row per input: id engine native(ok|exitN|SIG) outEq errEq [scopeEq] per bundle.
// SCOPE names a file holding one regex: scopeEq compares only the stderr lines
// it matches (this mission's sites), in order, so other unported diagnostics
// on a corpus row do not hide the result.
// The port's stderr is what agseterrf receives (C's prefixed text) plus
// console.error lines. Each port render runs in its own process (module
// statics carry across renders). Oracle paths from oracle-paths.mjs (ADR-0004);
// DOT_BIN and GVBINDIR override them, as in the corpus scripts.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ORACLE_DOT_BIN, defaultGvbindir } from '../../../test/corpus/oracle-paths.mjs';

const FMT = process.env.FMT ?? 'dot';
const ENGINES = ['dot', 'neato', 'fdp', 'sfdp', 'circo', 'twopi', 'osage', 'patchwork'];
const MAX_BUFFER = 1 << 28;
const NATIVE_TIMEOUT_MS = 120_000;
const DOT_BIN = process.env.DOT_BIN ?? ORACLE_DOT_BIN;
const SCOPE = process.env.SCOPE
  ? new RegExp(readFileSync(process.env.SCOPE, 'utf8').trim())
  : null;
const scoped = (err) => err.split('\n').filter((l) => SCOPE.test(l)).join('\n');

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
    out = `PORT THREW: ${e?.message ?? e}`;
  }
  process.stdout.write(JSON.stringify({ out, err: errs.join('') }));
}

function runPort(bundle, engine, file) {
  const r = spawnSync(
    process.execPath, [process.argv[1], '--child', bundle, FMT, engine, file],
    { encoding: 'utf8', maxBuffer: MAX_BUFFER },
  );
  if (r.status !== 0) return { out: `PORT FAILED: ${r.stderr}`, err: '' };
  return JSON.parse(r.stdout);
}

function runNative(engine, file) {
  const r = spawnSync(DOT_BIN, [`-K${engine}`, `-T${FMT}`, file], {
    encoding: 'utf8', maxBuffer: MAX_BUFFER, timeout: NATIVE_TIMEOUT_MS,
    env: { ...process.env, GVBINDIR: defaultGvbindir(engine) },
  });
  const status = r.signal ? r.signal : r.status === 0 ? 'ok' : `exit${r.status}`;
  return { out: r.stdout ?? '', err: r.stderr ?? '', status };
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
  if (process.env.OUT) mkdirSync(process.env.OUT, { recursive: true });
  for (const file of inputs) {
    const id = basename(file).replace(/\.(gv|dot)$/, '');
    const engine = engineOf(file);
    const nat = runNative(engine, file);
    const cols = [id, engine, nat.status];
    for (const [i, b] of bundles.entries()) {
      const p = runPort(b, engine, file);
      cols.push(p.out === nat.out ? 'out=' : 'out≠', p.err === nat.err ? 'err=' : 'err≠');
      if (SCOPE) cols.push(scoped(p.err) === scoped(nat.err) ? 'scope=' : 'scope≠');
      if (process.env.OUT) save(process.env.OUT, `${id}.${i === 0 ? 'base' : 'head'}`, p);
    }
    if (process.env.OUT) save(process.env.OUT, `${id}.native`, nat);
    console.log(cols.join('\t'));
  }
}

await main();
