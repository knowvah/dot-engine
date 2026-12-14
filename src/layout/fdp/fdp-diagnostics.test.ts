// SPDX-License-Identifier: EPL-2.0
/**
 * Issues #255, #256 and #270 (#318 T5): fdp's `checkCompound`,
 * `deriveGraph` and `chkPos` diagnostics and neato's `user_pos` error, at C's
 * sites with C's text.
 *
 * Provenance: each probe and its native stderr are files of
 * `plans/issue-318-diagnostics-audit/harness/` (`probes/<name>.gv`,
 * `native/<name>.err`), native being the carried 16.1.2 oracle
 * (`-K<engine> -Tdot`, `GVBINDIR=/tmp/ghl1612-carried-all`). Native crashes
 * (SIGSEGV) after the warning on the two nested-cluster probes and exits 1
 * on `fdp-c256-noncomparable` and `neato-c270-bad-pos` (#299); only stderr
 * is compared. The `.5`/`+1` inputs are silent on the same oracle
 * (2026-12-10): C's sscanf `%lf` reads them, so the port must too.
 *
 * @see lib/common/utils.c:checkCompound
 * @see lib/fdpgen/layout.c:deriveGraph
 * @see lib/fdpgen/layout.c:chkPos
 * @see lib/neatogen/neatoinit.c:user_pos
 */
import { describe, expect, it } from 'vitest';
import { probe318, renderStderr } from '../../../test/helpers/stderr.js';
import type { EngineName } from '../../gvc/context.js';
import { createGraph } from '../../api/builder.js';
import { withMessages } from '../../../test/helpers/native-probe.js';
import { renderFormat } from '../../../test/helpers/render-format.js';

const PROBES: readonly (readonly [name: string, engine: EngineName])[] = [
  ['fdp-c255-cycle', 'fdp'],
  ['fdp-c255-head-cl-in-tail-cl', 'fdp'],
  ['fdp-c255-head-node-in-tail', 'fdp'],
  ['fdp-c255-mapc', 'fdp'],
  ['fdp-c255-tail-cl-in-head-cl', 'fdp'],
  ['fdp-c255-tail-node-in-head', 'fdp'],
  ['fdp-c256-noncomparable', 'fdp'],
  ['fdp-s325-coords', 'fdp'],
  ['neato-c270-bad-pos', 'neato'],
];

describe('fdp cluster-edge, derive and coords diagnostics; neato user_pos', () => {
  it.each(PROBES)('%s: stderr equals native', (name, engine) => {
    const { src, native } = probe318(name);
    const run = renderStderr(src, engine);
    expect(run.error).toBeNull();
    expect(run.stderr).toBe(native);
  });

  // Native's stderr on the carried 16.1.3 oracle (-Kfdp -Tsvg).
  it.each([
    ['a head node in the tail cluster', 'graph { subgraph cluster_a { "%x" } cluster_a -- "%x" }',
      'Warning: head node %3 inside tail cluster cluster_a\n'],
    ['a tail node in the head cluster', 'graph { subgraph cluster_a { "%x" } "%x" -- cluster_a }',
      'Warning: tail node %3 inside head cluster cluster_a\n'],
    ['a node of two clusters', 'graph { subgraph cluster_a { "%x"; a } subgraph cluster_b { "%x"; b } }',
      'Error: node "%3" is contained in two non-comparable clusters "cluster_b" and "cluster_a"\n'],
    ['a nameless node of two nameless clusters',
      'graph { subgraph { cluster=true; "%x"; a } subgraph { cluster=true; "%x"; b } }',
      'Warning: Two clusters named %7 - the second will be ignored\n'
      + 'Error: node "%3" is contained in two non-comparable clusters "%3" and "%3"\n'],
  ])('names objects as agnameof does: %s', (_what, src, err) => {
    expect(renderStderr(src, 'fdp').stderr).toBe(err);
  });

  // Only a program can name a cluster and a node "%a" alike; agnameof gives that name back
  // (#321's api-names.c). The texts are the formats of utils.c:checkCompound.
  it.each([
    ['%a', '%b', 'Warning: head cluster %b inside tail cluster %a\n'],
    ['%b', '%a', 'Warning: tail cluster %b inside head cluster %a\n'],
    ['%a', '%a', 'Warning: cluster cycle %a -- %a not supported\n'],
  ])('an edge %s -- %s between nested clusters a program named', (tail, head, err) => {
    const built = createGraph({ name: 'G', directed: false });
    const outer = built.addSubgraph('%a', { cluster: 'true' });
    outer.addSubgraph('%b', { cluster: 'true' }).addNode('n');
    built.addNode('%a');
    built.addNode('%b');
    built.addEdge(tail, head);
    expect(withMessages(() => renderFormat(built.graph, 'svg', 'fdp')).err).toBe(err);
  });

  // Code review: pos/coords boundary cases (empty, single value, trailing
  // garbage, exponent, '!') are untested. Revisit if scanCommaDoubles or
  // chkPos/user_pos parsing changes.
  it('user_pos reads what sscanf %lf reads: .5 and +1 are positions, not errors', () => {
    const run = renderStderr('graph { a [pos=".5,1"]; b [pos="+1,2"]; a -- b }', 'neato');
    expect(run.stderr).toBe('');
    // Native -Tdot node positions on this input (the port's equal them).
    expect(run.stdout).toContain('pos="27,18"');
    expect(run.stdout).toContain('pos="59.199,82.399"');
  });

  it('chkPos reads what sscanf %lf reads: a .5 coord is no warning', () => {
    const run = renderStderr('graph { subgraph cluster_a { coords=".5,0,1,1"; a } b; a -- b }', 'fdp');
    expect(run.stderr).toBe('');
  });

  it('user_pos: whitespace before the comma fails, as sscanf\'s literal "," does', () => {
    const run = renderStderr('graph { a [pos="1 ,2"] }', 'neato');
    expect(run.stderr).toBe('Error: node a, position 1 ,2, expected two doubles\n');
  });
});
