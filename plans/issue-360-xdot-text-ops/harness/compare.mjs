// SPDX-License-Identifier: EPL-2.0
// Port against native for issue #360, every engine, svg and xdot.
//   node compare.mjs <bundle.mjs> <input.dot>...
// xdot must be byte-equal. svg is compared from `<g id="graph0"` on: the lines
// before it hold the generator comment and the wrapped <svg> tag, which differ
// by design. Prints one line per input, engine and format; exit 1 on any DIFF
// or ERROR (a native failure or a port throw), exit 2 on a missing argument.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ORACLE_DOT_BIN, defaultGvbindir } from '../../../test/corpus/oracle-paths.mjs';

const ENGINES = ['dot', 'neato', 'fdp', 'sfdp', 'circo', 'twopi', 'osage'];
const FORMATS = ['svg', 'xdot'];
const BODY_START = '<g id="graph0"';
const NATIVE_TIMEOUT_MS = 60000;

const [bundle, ...inputs] = process.argv.slice(2);
if (bundle === undefined || inputs.length === 0) {
  console.error('usage: node compare.mjs <bundle.mjs> <input.dot>...');
  process.exit(2);
}
const m = await import(pathToFileURL(bundle).href);

function native(src, engine, fmt) {
  const r = spawnSync(ORACLE_DOT_BIN, [`-K${engine}`, `-T${fmt}`], {
    input: src, env: { ...process.env, GVBINDIR: defaultGvbindir(engine) }, maxBuffer: 1 << 26,
    timeout: NATIVE_TIMEOUT_MS,
  });
  const why = r.error?.message ?? (r.signal === null ? `exit ${r.status}` : `signal ${r.signal}`);
  if (r.error !== undefined || r.status !== 0) throw new Error(`native ${why}: ${r.stderr}`);
  return r.stdout.toString('utf8');
}

function port(src, engine, fmt) {
  return fmt === 'svg' ? m.renderSvg(src, engine) : m.render(m.parse(src), fmt, { engine });
}

const body = (svg) => svg.slice(svg.indexOf(BODY_START));

let diffs = 0;
for (const file of inputs) {
  const src = fs.readFileSync(file, 'utf8');
  for (const engine of ENGINES) {
    for (const fmt of FORMATS) {
      try {
        const a = native(src, engine, fmt);
        const b = port(src, engine, fmt);
        const same = fmt === 'svg' ? body(a) === body(b) : a === b;
        if (!same) diffs++;
        console.log(`${same ? 'SAME' : 'DIFF'} ${engine} ${fmt} ${file}`);
      } catch (e) {
        diffs++;
        console.log(`ERROR ${engine} ${fmt} ${file}: ${e instanceof Error ? e.message : e}`);
      }
    }
  }
}
console.log(`${diffs} diffs`);
process.exit(diffs === 0 ? 0 : 1);
