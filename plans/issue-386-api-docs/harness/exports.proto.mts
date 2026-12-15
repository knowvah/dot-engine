// SPDX-License-Identifier: EPL-2.0
// Planning prototype for #386 (not run by any test). Paths are the planner's.
import ts from '/Users/scottseely/git/knowvah/dot-engine/node_modules/typescript/lib/typescript.js';
import { readFileSync } from 'node:fs';
const R = process.argv[2];
const prog = ts.createProgram([`${R}/src/index.ts`,`${R}/src/api/index.ts`,`${R}/src/render/index.ts`], { strict: true, module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, target: ts.ScriptTarget.ES2022, noEmit: true });
const chk = prog.getTypeChecker();
const names = new Set<string>();
for (const e of ['src/index.ts','src/api/index.ts','src/render/index.ts']) {
  const sf = prog.getSourceFile(`${R}/${e}`)!;
  for (const s of chk.getExportsOfModule(chk.getSymbolAtLocation(sf)!)) names.add(s.name);
}
const docs = ['api.md','types.md'].map(f => readFileSync(`${R}/docs-site/guide/${f}`,'utf8')).join('\n');
const missing = [...names].filter(n => !new RegExp('\\b'+n+'\\b').test(docs)).sort();
console.log(JSON.stringify([...names].sort()));
