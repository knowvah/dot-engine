// SPDX-License-Identifier: EPL-2.0
// Issue #404: does a probe's output or message text change between two bundles?
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const [b, h, fmts, ...files] = process.argv.slice(2);
const run = async (bundle, f, fmt) => {
  const mod = await import(pathToFileURL(bundle).href);
  const errs = []; mod.agseterrf((s) => { errs.push(s); return 0; });
  let out = '';
  try { out = mod.render(mod.parse(new Uint8Array(readFileSync(f))), fmt); } catch (e) { out = `THROW ${e.message}`; }
  return out + '\n--\n' + errs.join('');
};
for (const f of files) for (const fmt of fmts.split(',')) {
  const x = await run(b, f, fmt), y = await run(h, f, fmt);
  console.log(f.split('/').pop(), fmt, x === y ? 'SAME' : 'CHANGED');
}
