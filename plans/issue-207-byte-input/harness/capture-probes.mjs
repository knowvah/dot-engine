// SPDX-License-Identifier: EPL-2.0
// Capture the carried oracle's stdout and stderr for the #207 byte probes.
//   node plans/issue-207-byte-input/harness/capture-probes.mjs   (from the repo root)
// Writes src/common/__fixtures__/utf8-byte-probes.json, which
// src/common/html-entities.bytes.test.ts replays through parse(Uint8Array).
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ORACLE_DOT_BIN, ORACLE_GVBINDIR } from '../../../test/corpus/oracle-paths.mjs';

const ascii = (s) => Array.from(s, (c) => c.charCodeAt(0));
const hex = (h) => (h === '' ? [] : h.split(' ').map((x) => parseInt(x, 16)));
const X20 = 'x'.repeat(20);
/** The #207 probe: a plaintext node, margin 0, Times 14, label = 20 x + suffix. */
const label = (suffix, graphAttrs = '', name = 'G') => [
  ...ascii(`digraph ${name}{ ${graphAttrs}node [shape=plaintext margin=0 fontname=Times fontsize=14]; a [label="${X20}`),
  ...suffix,
  ...ascii('"] }'),
];

/** [name, format, source bytes] */
const PROBES = [
  ['no suffix', 'plain', label([])],
  ['naked trail 80', 'plain', label(hex('80'))],
  ['naked trail 9C', 'plain', label(hex('9c'))],
  ['naked trail A0', 'plain', label(hex('a0'))],
  ['naked trail BF', 'plain', label(hex('bf'))],
  ['two naked trails 80 80', 'plain', label(hex('80 80'))],
  ['valid C2 80', 'plain', label(hex('c2 80'))],
  ['valid 3-byte E2 82 AC', 'plain', label(hex('e2 82 ac'))],
  ['valid 4-byte F0 9F 98 80', 'plain', label(hex('f0 9f 98 80'))],
  ['stray lead D2 at the end', 'plain', label(hex('d2'))],
  ['stray lead D2 before x', 'plain', label([...hex('d2'), ...ascii('x')])],
  ['3-byte cut after one trail E2 82 78', 'plain', label(hex('e2 82 78'))],
  ['3-byte cut by the end E2 82', 'plain', label(hex('e2 82'))],
  ['4-byte cut after two trails F0 9F 98 x', 'plain', label([...hex('f0 9f 98'), ...ascii('x')])],
  ['byte F8', 'plain', label(hex('f8'))],
  ['byte FF', 'plain', label(hex('ff'))],
  ['overlong E0 80 80 passes C', 'plain', label(hex('e0 80 80'))],
  ['encoded surrogate ED A0 80 passes C', 'plain', label(hex('ed a0 80'))],
  ['&amp; after a naked trail', 'plain', label([...hex('80'), ...ascii('&amp;')])],
  ['&amp; after a stray lead', 'plain', label([...hex('d2'), ...ascii('&amp;')])],
  ['&#233; after a stray 3-byte lead', 'plain', label([...hex('e2'), ...ascii('&#233;z')])],
  ['unknown entity after a naked trail', 'plain', label([...hex('bf'), ...ascii('&nope;')])],
  ['two bad sequences, one warning: D2 x FF', 'plain', label([...hex('d2'), ...ascii('x'), ...hex('ff')])],
  ['two bad sequences, one warning: FF x D2', 'plain', label([...hex('ff'), ...ascii('x'), ...hex('d2')])],
  ['anonymous graph is named %1', 'plain', [...ascii('digraph { a [label="'), ...hex('d2'), ...ascii('x"] }')]],
  ['two labels in one graph warn once', 'plain',
    [...ascii('digraph G { a [label="'), ...hex('d2'), ...ascii('x"]; b [label="'), ...hex('ff'), ...ascii('"]; a -> b [label="'), ...hex('e2 82'), ...ascii('"] }')]],
  ['graph label with a stray lead', 'plain', [...ascii('digraph G { label="t'), ...hex('d2'), ...ascii('"; a }')]],
  ['naked trail in xdot', 'xdot', label(hex('80'))],
  ['stray lead in xdot', 'xdot', label([...hex('d2'), ...ascii('x')])],
  ['naked trail in dot', 'dot', label(hex('80'))],
  ['stray lead in dot', 'dot', label([...hex('d2'), ...ascii('x')])],
  ['naked trail in svg', 'svg', label(hex('80'))],
  ['stray lead in svg', 'svg', label([...hex('d2'), ...ascii('x')])],
  ['latin1: naked B0 is C2 B0, no warning', 'plain', label(hex('b0'), 'charset=latin1; ')],
  ['latin1: D2 and FF', 'plain', label([...hex('d2'), ...ascii('x'), ...hex('ff')], 'charset=latin1; ')],
  ['latin1: entities', 'plain', label([...hex('e9'), ...ascii('&amp;&#233;&nope;')], 'charset=latin1; ')],
  ['latin1: xdot', 'xdot', label(hex('b0 e9'), 'charset=latin1; ')],
  ['latin1: svg', 'svg', label(hex('b0 e9'), 'charset=latin1; ')],
  ['tooltip with a stray lead and a naked trail, cmapx', 'cmapx',
    [...ascii('digraph G { a [label=x URL="u" tooltip="t'), ...hex('d2'), ...ascii('x'), ...hex('80'), ...ascii('&amp;"] }')]],
  ['tooltip with a stray lead and a naked trail, svg', 'svg',
    [...ascii('digraph G { a [label=x URL="u" tooltip="t'), ...hex('d2'), ...ascii('x'), ...hex('80'), ...ascii('&amp;"] }')]],
  ['latin1 tooltip, cmapx', 'cmapx',
    [...ascii('digraph G { charset=latin1; a [label=x URL="u" tooltip="t'), ...hex('d2'), ...ascii('x'), ...hex('80'), ...ascii('&amp;"] }')]],
  ['edge tooltip with a stray lead, cmapx', 'cmapx',
    [...ascii('digraph G { a -> b [URL="u" tooltip="e'), ...hex('ff'), ...ascii('"] }')]],  // json: the port prints the same values in JSON.stringify's layout, so the
  // replay compares the label, text and name lines only.
  ['json, charset=latin1: attribute converted once, draw text twice', 'json', label(hex('e4 b0'), 'charset=latin1; ')],
  ['json, no charset: attribute bytes raw, draw text converted', 'json', label([...hex('80'), ...ascii('x'), ...hex('d2'), ...ascii('y')])],
  ['json, no charset: a node name with a naked trail byte', 'json',
    [...ascii('digraph G { n'), ...hex('80'), ...ascii(' -> b }')]],
];

const PROBE_TIMEOUT_MS = 60_000;
const dir = mkdtempSync(join(tmpdir(), 'i207-probes-'));
const out = PROBES.map(([name, format, bytes], i) => {
  const file = join(dir, `p${i}.dot`);
  writeFileSync(file, Uint8Array.from(bytes));
  const r = spawnSync(ORACLE_DOT_BIN, ['-Kdot', `-T${format}`, file], {
    env: { ...process.env, GVBINDIR: ORACLE_GVBINDIR },
    encoding: 'buffer',
    timeout: PROBE_TIMEOUT_MS,
  });
  // A run that never started or was killed has no stderr to quote.
  if (r.error) throw new Error(`${name}: dot did not run: ${r.error.message}`, { cause: r.error });
  if (r.signal) throw new Error(`${name}: dot killed by ${r.signal}`);
  if (r.status !== 0) throw new Error(`${name}: dot exited ${r.status}: ${r.stderr.toString('latin1')}`);
  return {
    name,
    format,
    source: Buffer.from(bytes).toString('hex'),
    stdout: r.stdout.toString('hex'),
    stderr: r.stderr.toString('hex'),
  };
});
const dest = new URL('../../../src/common/__fixtures__/utf8-byte-probes.json', import.meta.url);
writeFileSync(dest, `${JSON.stringify({ oracle: 'graphviz 16.1.2 carried (ADR-0004), -Kdot', probes: out }, null, 1)}\n`);
console.log(`wrote ${out.length} probes`);
