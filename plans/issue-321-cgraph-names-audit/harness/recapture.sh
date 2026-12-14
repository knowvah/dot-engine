#!/usr/bin/env bash
# SPDX-License-Identifier: EPL-2.0
# Issue #321: write the carried oracle's own output for every probe to
# native/<probe>.<fmt> (and native/<probe>.err, the -Tdot stderr with the file
# name removed, when it is not empty). The engine is the probe name's prefix.
# native/ORACLE names the oracle that wrote them: the version, then the carried
# patches. The tests under src/ read these and check the version. Everything is rendered before anything is
# written, so a plugin dir that lost its config8 leaves native/ as it was. A
# probe native rejects has an .err file only.
#   bash recapture.sh
set -eu
cd "$(dirname "$0")" || exit 1
node - <<'JS'
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
(async () => {
  const { ORACLE_DOT_BIN, ORACLE_VERSION, defaultGvbindir } = await import(process.cwd() + '/../../../test/corpus/oracle-paths.mjs');
  // Syntax errors, and one html label that does not parse.
  const REJECTED = new Set(['dot-c05-plain', 'dot-l06-trail', 'dot-l07-mixed', 'dot-s08-aftererr', 'dot-b03-htmlerr']);
  for (const engine of ['dot', 'neato']) {
    const config = `${defaultGvbindir(engine)}/config8`;
    if (!fs.existsSync(config)) throw new Error(`${config} is missing: run GVBINDIR=<dir> <dot> -c`);
  }
  const patches = fs.readdirSync('../../../test/corpus/oracle-patches').filter((f) => f.endsWith('.patch')).sort();
  const files = new Map([['ORACLE', `${[ORACLE_VERSION, ...patches].join('\n')}\n`]]);
  for (const f of fs.readdirSync('probes').sort()) {
    const id = f.replace(/\.gv$/, '');
    const engine = id.split('-')[0];
    for (const fmt of ['dot', 'plain']) {
      const r = spawnSync(ORACLE_DOT_BIN, [`-K${engine}`, `-T${fmt}`, `probes/${f}`], {
        env: { ...process.env, GVBINDIR: defaultGvbindir(engine) }, timeout: 120000,
      });
      if (r.error) throw r.error;
      if (r.status !== (REJECTED.has(id) ? 1 : 0)) {
        throw new Error(`${id} ${fmt}: exit ${r.status ?? r.signal}: ${r.stderr}`);
      }
      if (r.status === 0) files.set(`${id}.${fmt}`, r.stdout);
      const err = r.stderr.toString('latin1').replaceAll(`probes/${f}: `, '');
      if (fmt === 'dot' && err.length > 0) files.set(`${id}.err`, Buffer.from(err, 'latin1'));
    }
  }
  fs.mkdirSync('native', { recursive: true });
  // Code review: recapture.sh deletes every native/ file this run did not produce, and names
  // each one. Revisit if probes are renamed or native/ holds hand-kept references.
  for (const f of fs.readdirSync('native')) {
    if (files.has(f)) continue;
    console.error(`removed native/${f}`);
    fs.rmSync(`native/${f}`);
  }
  for (const [f, text] of files) fs.writeFileSync(`native/${f}`, text);
})().catch((e) => { console.error(e.message); process.exit(1); });
JS
