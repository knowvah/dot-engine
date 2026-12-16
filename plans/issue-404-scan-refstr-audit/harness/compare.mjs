// SPDX-License-Identifier: EPL-2.0
// Issue #404 (audit: scan.l, refstr.c): native vs one or two port bundles, bytes in,
// bytes out.
//   [FMTS=plain,dot] [MODE=string] npx tsx compare.mjs <base.mjs> [<head.mjs>] <in.gv...>
// The engine is the probe's file-name prefix when it is an engine name, else dot.
// Native reads the file on stdin, so its InputFile is "<stdin>"; that prefix is
// rewritten to the port's ("input" in chkNum, nothing before "syntax error").
// The port reads the file's bytes with parse(Uint8Array) (MODE=string: as UTF-8
// text), takes messages with agseterrf, escapes them as default_usererrf does
// (lib/cgraph/agerror.c) and writes everything with encodeBytes, so both sides
// are bytes. A parse that throws prints nothing on stdout.
// plain, dot, xdot and stderr compare as bytes; svg and json compare with the golden
// comparators (test/golden, 0.01 tolerance), as the conformance bar says: SEQ / SDIFF.
// One TSV row per input and format:
//   probe engine fmt native-exit then per bundle: out=EQ|DIFF err=EQ|DIFF
// With OUT=<dir>, each DIFF writes <dir>/<probe>.<fmt>.<n|b|h>.{out,err}.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ORACLE_DOT_BIN, defaultGvbindir } from '../../../test/corpus/oracle-paths.mjs';
import { compareSvg } from '../../../test/golden/compare.ts';
import { compareJson } from '../../../test/golden/compare-json.ts';

/** True when the outputs match: bytes, or structurally for svg and json. */
function same(fmt, n, p) {
  if (n.equals(p)) return 'EQ';
  if (n.length === 0 || p.length === 0) return 'DIFF';
  const [a, b] = [p.toString('utf8'), n.toString('utf8')];
  try {
    if (fmt === 'svg') return compareSvg(a, b, 'deterministic').pass ? 'SEQ' : 'SDIFF';
    if (fmt.startsWith('json')) return compareJson(a, b).pass ? 'SEQ' : 'SDIFF';
  } catch {
    return 'SDIFF'; // not well-formed (a control character in svg), so not equal
  }
  return 'DIFF';
}

const ENGINES = ['dot', 'neato', 'fdp', 'sfdp', 'circo', 'twopi', 'osage', 'patchwork'];
const FMTS = (process.env.FMTS ?? 'plain,dot,xdot,json,svg').split(',');
const DOT_BIN = process.env.DOT_BIN ?? ORACLE_DOT_BIN;
const MAX_BUFFER = 1 << 28;

const engineOf = (f) => (ENGINES.includes(basename(f).split('-')[0]) ? basename(f).split('-')[0] : 'dot');

/** default_usererrf: gv_iscntrl && !gv_isspace becomes \ooo. */
function escapeControl(s) {
  let out = '';
  for (const ch of s) {
    const c = ch.codePointAt(0);
    const ws = c >= 0x09 && c <= 0x0d;
    out += (c < 0x20 || c === 0x7f) && !ws ? `\\${c.toString(8).padStart(3, '0')}` : ch;
  }
  return out;
}

async function child(bundle, fmt, engine, file) {
  const mod = await import(pathToFileURL(bundle).href);
  const errs = [];
  mod.agseterrf((s) => { errs.push(s); return 0; });
  const src = process.env.MODE === 'string' ? readFileSync(file, 'utf8') : new Uint8Array(readFileSync(file));
  let out = '';
  // A ParseError prints nothing, as native exits on a syntax error; any other
  // throw is a port crash, kept in err so it cannot pass for empty output.
  try { out = mod.render(mod.parse(src), fmt, { engine }); } catch (e) {
    out = '';
    if (!(e instanceof mod.ParseError)) errs.push(`THROW ${e?.message ?? e}`);
  }
  const enc = (s) => Buffer.from(mod.encodeBytes(s)).toString('latin1');
  process.stdout.write(JSON.stringify({ out: enc(out), err: enc(escapeControl(errs.join(''))) }));
}

function port(bundle, fmt, engine, file) {
  const r = spawnSync(process.execPath, [...process.execArgv, process.argv[1], '--child', bundle, fmt, engine, file],
    { maxBuffer: MAX_BUFFER, env: process.env });
  const failed = JSON.stringify({ out: '', err: `PORT FAILED (status ${r.status}): ${r.stderr?.toString() ?? ''}` });
  const j = JSON.parse(r.stdout.toString() || failed);
  return { out: Buffer.from(j.out, 'latin1'), err: Buffer.from(j.err, 'latin1') };
}

function native(fmt, engine, file) {
  const r = spawnSync(DOT_BIN, [`-K${engine}`, `-T${fmt}`], {
    input: readFileSync(file), maxBuffer: MAX_BUFFER,
    env: { ...process.env, GVBINDIR: defaultGvbindir(engine) },
  });
  if (r.error) throw new Error(`native oracle ${DOT_BIN} did not run: ${r.error.message}`);
  const err = r.stderr.toString('latin1').replaceAll('<stdin>: ', '').replaceAll('of <stdin> ', 'of input ');
  return { out: r.stdout, err: Buffer.from(err, 'latin1'), status: r.status };
}

if (process.argv[2] === '--child') {
  await child(...process.argv.slice(3));
} else {
  const bundles = process.argv.slice(2).filter((a) => a.endsWith('.mjs'));
  const files = process.argv.slice(2).filter((a) => !a.endsWith('.mjs'));
  const out = process.env.OUT;
  if (out) mkdirSync(out, { recursive: true });
  for (const file of files) {
    const engine = engineOf(file);
    for (const fmt of FMTS) {
      const n = native(fmt, engine, file);
      const cols = [basename(file, '.gv'), engine, fmt, `exit${n.status}`];
      bundles.forEach((b, i) => {
        const p = port(b, fmt, engine, file);
        const so = same(fmt, n.out, p.out), ee = n.err.equals(p.err);
        const eo = so === 'EQ' || so === 'SEQ';
        cols.push(`out=${so} err=${ee ? 'EQ' : 'DIFF'}`);
        if (out && !(eo && ee)) {
          const stem = `${out}/${basename(file, '.gv')}.${fmt}`;
          writeFileSync(`${stem}.n.out`, n.out); writeFileSync(`${stem}.n.err`, n.err);
          const tag = i === 0 ? 'b' : 'h';
          writeFileSync(`${stem}.${tag}.out`, p.out); writeFileSync(`${stem}.${tag}.err`, p.err);
        }
      });
      console.log(cols.join('\t'));
    }
  }
}
