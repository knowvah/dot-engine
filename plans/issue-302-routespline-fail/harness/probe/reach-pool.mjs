// SPDX-License-Identifier: EPL-2.0
// Code review: harness script imports Node built-ins (fs, child_process).
// Revisit if it is moved under src/ or included in a browser bundle.
// Planning reach scan for #302; see reach-instrument.md.
// args: bundle idsfile corpusRoot outdir concurrency timeoutMs engines...
import fs from 'node:fs'; import { spawn } from 'node:child_process';
const [bundle, idsFile, root, outdir, conc, tmo, ...engines] = process.argv.slice(2);
const rows = JSON.parse(fs.readFileSync(idsFile, 'utf8'));
const done = new Set();
for (const e of engines) { const f = `${outdir}/reach-${e}.jsonl`; if (fs.existsSync(f)) for (const l of fs.readFileSync(f, 'utf8').split('\n')) if (l) { const r = JSON.parse(l); done.add(`${r.engine}|${r.id}`); } }
const jobs = []; for (const e of engines) for (const r of rows) if (!done.has(`${e}|${r.id}`)) jobs.push({ e, r });
let i = 0;
const one = () => new Promise(res => {
  if (i >= jobs.length) return res(false);
  const { e, r } = jobs[i++]; let out = '';
  const c = spawn(process.execPath, ['reach-one.mjs', bundle, e, `${root}/${r.path}`, r.id], { cwd: outdir });
  const t = setTimeout(() => c.kill('SIGKILL'), Number(tmo));
  c.stdout.on('data', d => out += d);
  c.on('close', code => { clearTimeout(t);
    const line = out.trim() || JSON.stringify({ id: r.id, engine: e, hit: null, caught: null, threw: code === null ? 'TIMEOUT' : `exit ${code}` });
    fs.appendFileSync(`${outdir}/reach-${e}.jsonl`, line + '\n'); res(true); });
});
const lane = async () => { while (await one()); };
await Promise.all(Array.from({ length: Number(conc) }, lane));
console.log('jobs', jobs.length);
