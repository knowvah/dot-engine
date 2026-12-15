// SPDX-License-Identifier: EPL-2.0
// Planning prototype for #386 (not run by any test). Paths are the planner's.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const root = process.argv[2], out = process.argv[3];
const files = ['README.md', ...readdirSync(join(root,'docs-site/guide')).filter(f=>f.endsWith('.md')).map(f=>'docs-site/guide/'+f)];
let total=0, imp=0; const langs={};
mkdirSync(out,{recursive:true});
for (const f of files) {
  const text = readFileSync(join(root,f),'utf8');
  const re = /^```(\w*)[^\n]*\n([\s\S]*?)^```/gm; let m;
  while ((m = re.exec(text))) {
    const lang=m[1]; langs[lang]=(langs[lang]??0)+1;
    if (!['ts','js','typescript','javascript','tsx','mjs'].includes(lang)) continue;
    total++;
    if (/from ['"]@knowvah\/dot-engine/.test(m[2])) {
      imp++;
      const line = text.slice(0,m.index).split('\n').length;
      const name = f.replace(/[\/.]/g,'_')+'_L'+line+'.ts';
      writeFileSync(join(out,name), m[2]);
    }
  }
}
console.log(JSON.stringify({total, imp, langs}));
