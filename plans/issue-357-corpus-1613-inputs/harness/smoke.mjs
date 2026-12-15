// SPDX-License-Identifier: EPL-2.0
// Issue #357 planning smoke: native carried 16.1.3 against a port bundle.
//   OUT=<dir> node smoke.mjs <bundle.mjs> <engine> <fmt,fmt,...> <name>=<file.dot>...
// Prints one row per case: name | engine | fmt | native exit | native bytes |
// native stderr line 1 | port status | port ms | port console.error line 1 |
// EQUAL/DIFF/-. svg is compared from `<g id="graph0"` on; every other format
// byte for byte, so json rows read DIFF on formatting alone: compare json with
// test/golden/compare-json.ts (T2's harness does). Writes each output under OUT.
// Port warnings go to console.warn and are not captured here.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ORACLE_DOT_BIN, defaultGvbindir } from '../../../test/corpus/oracle-paths.mjs';

const NATIVE_TIMEOUT_MS = 120000;
/** Room for native's largest output on the planning inputs (256 MiB). */
const NATIVE_MAX_BUFFER = 1 << 28;
/** A case name is used in output file names, so it may hold no path separator. */
const CASE_NAME = /^[\w.-]+$/;
const [bundle, engine, formats, ...cases] = process.argv.slice(2);
const OUT = process.env.OUT;
if (!bundle || !engine || !formats || cases.length === 0 || !OUT) {
  console.error('usage: OUT=<dir> node smoke.mjs <bundle.mjs> <engine> <fmts> <name>=<file>...');
  process.exit(2);
}
fs.mkdirSync(OUT, { recursive: true });
const m = await import(pathToFileURL(bundle).href);

function native(src, fmt) {
  const r = spawnSync(ORACLE_DOT_BIN, [`-K${engine}`, `-T${fmt}`], {
    input: src, env: { ...process.env, GVBINDIR: defaultGvbindir(engine) },
    maxBuffer: NATIVE_MAX_BUFFER, timeout: NATIVE_TIMEOUT_MS,
  });
  // A spawn failure (ENOENT), a timeout (ETIMEDOUT) or an overflow (ENOBUFS)
  // is a harness fault, not native's exit status.
  const status = r.error ? `harness-error ${r.error.code ?? r.error.message}`
    : r.signal ? `sig ${r.signal}` : `exit ${r.status}`;
  return {
    out: r.stdout?.toString('utf8') ?? '',
    err: r.stderr?.toString('utf8') ?? '',
    status,
    ok: !r.error && r.status === 0,
  };
}

function port(src, fmt) {
  const errs = [];
  const orig = console.error;
  console.error = (...a) => errs.push(a.join(' '));
  const t0 = Date.now();
  let out = '';
  let status = 'ok';
  try {
    out = fmt === 'svg' ? m.renderSvg(src, engine) : m.render(m.parse(src), fmt, { engine });
  } catch (e) {
    status = `THROW ${String(e?.message ?? e).slice(0, 160)}`;
  } finally {
    console.error = orig;
  }
  return { out, errs, status, ms: Date.now() - t0 };
}

/** svg from `<g id="graph0"` on; the whole document when it has no such element. */
function body(fmt, s) {
  const at = fmt === 'svg' ? s.indexOf('<g id="graph0"') : -1;
  return at < 0 ? s : s.slice(at);
}

for (const c of cases) {
  const eq = c.indexOf('=');
  const name = c.slice(0, eq);
  const file = c.slice(eq + 1);
  if (eq < 0 || !CASE_NAME.test(name) || !file) {
    console.error(`bad case ${JSON.stringify(c)}: want <name>=<file>, name matching ${CASE_NAME}`);
    process.exit(2);
  }
  const src = fs.readFileSync(file, 'utf8');
  for (const fmt of formats.split(',')) {
    const n = native(src, fmt);
    const p = port(src, fmt);
    const cmp = n.ok && p.status === 'ok' ? (body(fmt, n.out) === body(fmt, p.out) ? 'EQUAL' : 'DIFF') : '-';
    const base = `${OUT}/${name}.${engine}.${fmt}`;
    fs.writeFileSync(`${base}.native`, n.out);
    fs.writeFileSync(`${base}.native.err`, n.err);
    fs.writeFileSync(`${base}.port`, p.out);
    fs.writeFileSync(`${base}.port.err`, p.errs.join('\n'));
    console.log([name, engine, fmt, n.status, `${n.out.length}B`,
      JSON.stringify(n.err.split('\n')[0].slice(0, 90)), p.status, `${p.ms}ms`,
      JSON.stringify((p.errs[0] ?? '').slice(0, 90)), cmp].join(' | '));
  }
}
