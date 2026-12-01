// SPDX-License-Identifier: EPL-2.0
// Issue #323 (audit: common/routespl.c): native vs one or two port bundles per
// probe and format, stdout AND stderr.
//   [FORMATS=dot,xdot] [OUT=<dir>] node compare.mjs <bundle.mjs> [<head.mjs>] <in.gv...>
// One TSV row per input and format:
//   id fmt native(ok|exitN|SEGV) outEq(base) errEq(base) [outEq(head) errEq(head)]
// stderr of the port = agerr messages (agseterrf) and console.error lines
// (printpath writes there, as C's fprintf(stderr) does), in emission order,
// each agerr message prefixed as C's default handler prints it ("Error: ",
// "Warning: "): the callback receives the already-prefixed text.
// With OUT set, writes <id>.<fmt>.{native,base,head}.{out,err} there.
// Each port render runs in its own process (module statics carry across
// renders). Oracle paths from test/corpus/oracle-paths.mjs (ADR-0004).
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ORACLE_DOT_BIN, ORACLE_GVBINDIR } from '../../../test/corpus/oracle-paths.mjs';

const FORMATS = (process.env.FORMATS ?? 'dot,xdot').split(',');
const MAX_BUFFER = 1 << 28;
const NATIVE_TIMEOUT_MS = 120_000;

async function renderChild(bundle, fmt, file) {
  const mod = await import(pathToFileURL(bundle).href);
  const errs = [];
  mod.agseterrf((s) => { errs.push(s); return 0; });
  console.error = (...a) => { errs.push(`${a.join(' ')}\n`); };
  let out;
  try {
    out = mod.render(mod.parse(readFileSync(file, 'utf8')), fmt, { engine: 'dot' });
  } catch (e) {
    out = `PORT THREW: ${e?.message ?? e}`;
  }
  process.stdout.write(JSON.stringify({ out, err: errs.join('') }));
}

function runPort(bundle, fmt, file) {
  const r = spawnSync(
    process.execPath, [process.argv[1], '--child', bundle, fmt, file],
    { encoding: 'utf8', maxBuffer: MAX_BUFFER },
  );
  if (r.status !== 0) return { out: `PORT FAILED: ${r.stderr}`, err: '' };
  return JSON.parse(r.stdout);
}

function runNative(fmt, file) {
  const r = spawnSync(ORACLE_DOT_BIN, ['-Kdot', `-T${fmt}`, file], {
    encoding: 'utf8', maxBuffer: MAX_BUFFER, timeout: NATIVE_TIMEOUT_MS,
    env: { ...process.env, GVBINDIR: ORACLE_GVBINDIR },
  });
  const status = r.signal === 'SIGSEGV' ? 'SEGV' : r.status === 0 ? 'ok' : `exit${r.status}`;
  return { out: r.stdout ?? '', err: r.stderr ?? '', status };
}

function save(dir, stem, res) {
  writeFileSync(join(dir, `${stem}.out`), res.out);
  writeFileSync(join(dir, `${stem}.err`), res.err);
}

function main(args) {
  const bundles = args.filter((a) => a.endsWith('.mjs'));
  const inputs = args.filter((a) => !a.endsWith('.mjs'));
  const outDir = process.env.OUT;
  if (outDir) mkdirSync(outDir, { recursive: true });
  const heads = bundles.length > 1 ? '\toutEqHead\terrEqHead\theadOutEqBase' : '';
  console.log(`id\tfmt\tnative\toutEqBase\terrEqBase${heads}`);
  for (const file of inputs) {
    const id = basename(file).replace(/\.(gv|dot)$/, '');
    for (const fmt of FORMATS) {
      const nat = runNative(fmt, file);
      const cols = [id, fmt, nat.status];
      const outs = bundles.map((b, i) => {
        const p = runPort(b, fmt, file);
        cols.push(p.out === nat.out ? 'same' : 'DIFF', p.err === nat.err ? 'same' : 'DIFF');
        if (outDir) save(outDir, `${id}.${fmt}.${i === 0 ? 'base' : 'head'}`, p);
        return p.out;
      });
      if (outs.length > 1) cols.push(outs[0] === outs[1] ? 'yes' : 'NO');
      if (outDir) save(outDir, `${id}.${fmt}.native`, nat);
      console.log(cols.join('\t'));
    }
  }
}

if (process.argv[2] === '--child') {
  await renderChild(process.argv[3], process.argv[4], process.argv[5]);
} else {
  main(process.argv.slice(2));
}
