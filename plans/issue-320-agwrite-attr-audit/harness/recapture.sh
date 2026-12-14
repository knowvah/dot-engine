#!/usr/bin/env bash
# SPDX-License-Identifier: EPL-2.0
# Issue #320: write the carried oracle's own output for every probe to
# native/<probe>.<fmt> (and native/<probe>.err, the -Tdot stderr, when it is not
# empty). The engine is the probe name's prefix. The tests under src/ read these.
# Everything is rendered before anything is written, so a plugin dir that lost its
# config8 (/tmp is cleaned) or one failing run leaves native/ as it was. A probe
# native rejects has an .err file only: its empty output is not a reference.
#   bash recapture.sh
set -eu
cd "$(dirname "$0")" || exit 1
node - <<'JS'
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
(async () => {
  const { ORACLE_DOT_BIN, defaultGvbindir } = await import(process.cwd() + '/../../../test/corpus/oracle-paths.mjs');
  const EXPECTED_STATUS = { 'dot-y19-layoutsub3': 1 }; // Layout type: "" not recognized
  for (const engine of ['dot', 'neato']) {
    const config = `${defaultGvbindir(engine)}/config8`;
    if (!fs.existsSync(config)) throw new Error(`${config} is missing: run GVBINDIR=<dir> <dot> -c`);
  }
  const files = new Map();
  for (const f of fs.readdirSync('probes').sort()) {
    const id = f.replace(/\.gv$/, '');
    const engine = id.split('-')[0];
    for (const fmt of ['dot', 'xdot']) {
      const r = spawnSync(ORACLE_DOT_BIN, [`-K${engine}`, `-T${fmt}`, `probes/${f}`], {
        env: { ...process.env, GVBINDIR: defaultGvbindir(engine) }, timeout: 120000,
      });
      if (r.error) throw r.error;
      if (r.status !== (EXPECTED_STATUS[id] ?? 0)) {
        throw new Error(`${id} ${fmt}: exit ${r.status ?? r.signal}: ${r.stderr}`);
      }
      if (r.status === 0) files.set(`${id}.${fmt}`, r.stdout);
      if (fmt === 'dot' && r.stderr.length > 0) files.set(`${id}.err`, r.stderr);
    }
  }
  fs.mkdirSync('native', { recursive: true });
  for (const f of fs.readdirSync('native')) if (!files.has(f)) fs.rmSync(`native/${f}`);
  for (const [f, text] of files) fs.writeFileSync(`native/${f}`, text);
})().catch((e) => { console.error(e.message); process.exit(1); });
JS
