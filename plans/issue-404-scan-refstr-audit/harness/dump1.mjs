// SPDX-License-Identifier: EPL-2.0
// Issue #404: write one bundle's output and messages for a file, as bytes.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const [bundle, fmt, file, out] = process.argv.slice(2);
const mod = await import(pathToFileURL(bundle).href);
const errs = []; mod.agseterrf((s) => { errs.push(s); return 0; });
let o = '';
try { o = mod.render(mod.parse(new Uint8Array(readFileSync(file))), fmt); } catch (e) { errs.push(`THROW ${e.message}\n`); }
writeFileSync(out, mod.encodeBytes(o)); writeFileSync(`${out}.err`, mod.encodeBytes(errs.join('')));
