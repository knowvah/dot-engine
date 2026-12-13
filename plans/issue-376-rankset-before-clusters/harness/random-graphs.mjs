// SPDX-License-Identifier: EPL-2.0
// What port-fuzz.mjs and warning-fuzz.mjs share: the seeded random graphs with nested clusters
// and rank sets, the `count` argument, and one native -Kdot -Tplain render.
import { spawnSync } from 'node:child_process';

const SEED = 7;
const NODES = 'abcdef';
const KINDS = ['same', 'min', 'max', 'source', 'sink'];

/** The graphs number 0 to `count` - 1; graph i starts with `opts[i % opts.length]`. */
export function* randomGraphs(count, opts) {
  let seed = SEED;
  const r = (n) => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return (seed >> 8) % n;
  };
  const node = () => NODES[r(NODES.length)];
  function body(depth) {
    let o = '';
    const n = 1 + r(3);
    for (let i = 0; i < n; i++) {
      const k = r(depth > 0 ? 6 : 3);
      if (k < 2) o += `${node()}->${node()};`;
      else if (k === 2) o += `${node()};`;
      else if (k === 3) o += `subgraph cluster_${r(5)}{${body(depth - 1)}}`;
      else if (k === 4) o += `{rank=${KINDS[r(5)]};${node()};${node()}}`;
      else o += `subgraph s${r(4)}{${body(depth - 1)}}`;
    }
    return o;
  }
  for (let i = 0; i < count; i++) yield `digraph G{${opts[i % opts.length]}${body(3)}${body(3)}}`;
}

/** The `count` argument, or exit 2: NaN or 0 graphs would look like a clean run. */
export function graphCount(text) {
  const n = Number(text);
  if (Number.isInteger(n) && n > 0) return n;
  console.error(`count must be a positive integer, got ${text}`);
  process.exit(2);
}

/** Native's stdout and stderr, and `died`: the signal it died on, 'TIMEOUT', or null. Exits 2
 * when the binary cannot start. */
export function nativePlain(dot, gvbindir, src, capMs) {
  const x = spawnSync(dot, ['-Kdot', '-Tplain'], {
    input: src, encoding: 'latin1', timeout: capMs, env: { ...process.env, GVBINDIR: gvbindir },
  });
  const timedOut = x.error?.code === 'ETIMEDOUT';
  if (x.error && !timedOut) {
    console.error(`cannot run ${dot}: ${x.error.message}`);
    process.exit(2);
  }
  return { stdout: x.stdout, stderr: x.stderr, died: timedOut ? 'TIMEOUT' : x.signal };
}

/** Exit 2 unless native renders a graph that cannot fail (a plugin directory without config8
 * makes every render exit 1 with nothing on stdout). */
export function requireNative(dot, gvbindir, capMs) {
  const { stdout, stderr } = nativePlain(dot, gvbindir, 'digraph G{a->b}', capMs);
  if (stdout.startsWith('graph ')) return;
  console.error(`${dot} with GVBINDIR=${gvbindir} does not render: ${stderr}`);
  process.exit(2);
}
