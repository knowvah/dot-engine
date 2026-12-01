// SPDX-License-Identifier: EPL-2.0
// The port's getDrawOps, one op per line. Usage:
//   npx tsx getdrawops.mts <file.gv> <engine> [bundle.mjs]
// With a bundle, getDrawOps and parse come from it (base/head comparison).
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const [file, engine, bundle] = process.argv.slice(2);
const mod = bundle !== undefined
  ? await import(pathToFileURL(bundle).href)
  : { ...(await import('../../../src/parser/index.ts')),
      ...(await import('../../../src/render/xdot-public.ts')) };
const ops = mod.getDrawOps(mod.parse(readFileSync(file, 'utf8')), { engine });
for (const op of ops) console.log(JSON.stringify(op));
