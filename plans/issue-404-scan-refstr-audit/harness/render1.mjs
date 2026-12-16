// SPDX-License-Identifier: EPL-2.0
// Issue #404: render one probe (bytes) with a bundle to stdout, for cmp01.mjs.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const [bundle, fmt, engine, file] = process.argv.slice(2);
const mod = await import(pathToFileURL(bundle).href);
process.stdout.write(mod.render(mod.parse(new Uint8Array(readFileSync(file))), fmt, { engine }));
