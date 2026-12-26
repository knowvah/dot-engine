// SPDX-License-Identifier: EPL-2.0
/** Test-harness hook: native's node positions in place of the port's own. */

import type { Graph } from '../../model/graph.js';

/**
 * T1 (iterative-parity-campaign, batch-1) injection hook: when
 * `GVTS_POS_INJECT` names a dump file, overwrite `n.info.pos` for every
 * matching node name before the caller's routing runs (`splineEdgesShifted` in
 * splines.ts, `fdpLayoutEngine` in ../fdp/index.ts) — mirroring the
 * native `spline_edges` entry point where the session-local POS_DUMP patch
 * captures oracle `ND_pos` (see
 * `plans/iterative-parity-campaign/diagrams/injection-recipe.md`). This lets
 * the attribution harness separate "port routing/emission is wrong" from
 * "the port's own node placement is just a different (but internally
 * consistent) FP-drift outcome" for the iterative engines (D1: pre-routing
 * `ND_pos` stage only).
 *
 * Dump lines look like `GVTS_POS <name> <x> <y>` (any other line, e.g. dot's
 * own stderr warnings mixed into the same capture, is ignored). Reads via
 * `process.getBuiltinModule` rather than a static `node:fs` import so the
 * browser bundle (esbuild, no `--platform=node`) never tries to resolve a
 * Node builtin — this whole function is inert (returns immediately) unless
 * `process` exists and `GVTS_POS_INJECT` is set, which is true only inside
 * the Node test harness, never in a browser render.
 *
 * An optional `GVTS_BB <llx> <lly> <urx> <ury>` line (points) overwrites the
 * graph bb as well. It is emitted only by the *fdp* dump site, and it is
 * load-bearing there: neato/sfdp reach this hook at the top of `spline_edges`,
 * one line ABOVE the `compute_bb` that derives GD_bb — so their bb is a pure
 * function of the injected positions and needs no injection of its own. fdp is
 * the exception: `GD_bb` is a product of `fdpLayout` itself (`finalCC` →
 * `setBB`, layout.c:1030), which has already run and returned by the time the
 * hook fires, so without this line the injected render keeps the port's OWN
 * (drifted) bb while emitting the oracle's node positions — a bb that belongs
 * to neither layout. That mismatch, not any defect in the port's bb code, is
 * what made `graph/bb`+`graph/_draw_` the largest not-cleared fdp bucket (60
 * ids, bb short on 24 and TALL on 18 — a sign-split no bb bug can produce).
 * The bb is layout-stage state exactly like `ND_pos`; neutralizing it is what
 * lets the comparison isolate routing/emission, which is all the harness
 * claims to measure.
 * @see lib/fdpgen/layout.c:1063 fdp_layout
 */
export function injectOraclePositions(g: Graph): void {
  // Code review: library code reads a file named by process.env.GVTS_POS_INJECT
  // (a test-harness hook). Revisit if this library runs in a Node service where
  // the environment or the named file can be influenced by untrusted parties,
  // or if the browser-only rule is enforced by a lint.
  if (typeof process === 'undefined') return;
  const dumpPath = process.env?.['GVTS_POS_INJECT'];
  if (!dumpPath || typeof process.getBuiltinModule !== 'function') return;
  const fs = process.getBuiltinModule('node:fs');
  if (!fs) return;
  // fdp also emits GVTS_CLUST_BB per cluster: like GD_bb, cluster boxes are a
  // product of fdpLayout's setBB (upstream of this hook) and are NOT re-derived
  // from injected positions, so they must be carried across too — otherwise the
  // injected render draws every cluster at the port's own (drifted) extent.
  // Map cluster name → subgraph so a dump line can find its target.
  const clustByName = new Map<string, Graph>();
  const collectClusters = (sg: Graph): void => {
    const n = sg.info.n_cluster ?? 0;
    const cl = sg.info.clust;
    if (!cl) return;
    for (let i = 0; i < n; i++) {
      const c = cl[i];
      if (c) {
        clustByName.set(c.name, c);
        collectClusters(c);
      }
    }
  };
  collectClusters(g);
  const text = fs.readFileSync(dumpPath, 'utf8');
  for (const line of text.split('\n')) {
    // Name is greedy: node names can contain spaces (and literal "\n" from
    // multi-line labels used as ids), so x and y are the trailing two tokens
    // and the name is everything between. `(.*)` (not `(.+)`) so a node with
    // the EMPTY name "" also injects — `\S+` skipped space-named nodes (2193),
    // `(.+)` still skipped empty-named nodes (2095's single "" node, which drags
    // its two incident edges ~1000pt when left un-injected).
    const m = /^GVTS_POS (.*) (\S+) (\S+)$/.exec(line);
    if (m) {
      const n = g.nodes.get(m[1]!);
      if (n) n.info.pos = [Number(m[2]), Number(m[3])];
      continue;
    }
    const cb = /^GVTS_CLUST_BB (\S+) (\S+) (\S+) (\S+) (\S+)/.exec(line);
    if (cb) {
      const c = clustByName.get(cb[1]!);
      if (c) {
        c.info.bb = {
          ll: { x: Number(cb[2]), y: Number(cb[3]) },
          ur: { x: Number(cb[4]), y: Number(cb[5]) },
        };
      }
      continue;
    }
    const b = /^GVTS_BB (\S+) (\S+) (\S+) (\S+)/.exec(line);
    if (b) {
      g.info.bb = {
        ll: { x: Number(b[1]), y: Number(b[2]) },
        ur: { x: Number(b[3]), y: Number(b[4]) },
      };
    }
  }
}
