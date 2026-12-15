// SPDX-License-Identifier: EPL-2.0
/**
 * #264: a subgraph made by the builder copies its parent's graph attributes,
 * as C's agsubg -> agopen1 -> agraphattr_init -> agmakeattrs does, so a graph
 * built through the API draws as native draws the same graph given as DOT text.
 *
 * Expected data: __fixtures__/agsubg-264-<id>.native-16.1.3.<fmt> is the
 * carried 16.1.3 oracle's output for the `dot` text of each case below, exit
 * status 0. The binary and its GVBINDIR are ORACLE_DOT_BIN and ORACLE_GVBINDIR
 * in test/corpus/oracle-paths.mjs (built by test/corpus/build-carried-oracle.sh;
 * regenerate the GVBINDIR with `GVBINDIR=<dir> <dot> -c` if config8 is gone):
 *   echo '<dot>' | GVBINDIR=<ORACLE_GVBINDIR> <ORACLE_DOT_BIN> -T<fmt> \
 *     > __fixtures__/agsubg-264-<id>.native-16.1.3.<fmt>
 * `newrank-fill` has an svg only: its `-Tdot` differs on the DOT text too, the
 * port writing the fill node inside cluster_x (#308, lib/cgraph/node.c:agdelnode).
 *
 * __fixtures__/agsafeset-order.native-16.1.3.txt is the output of
 * plans/issue-264-agsubg-agmakeattrs/harness/agsafeset-order.c, a C program
 * linked against the carried build's libcgraph and libgvc that makes the calls
 * of the order case below (agsafeset, agsubg, agget, then gvLayout dot and
 * gvRender dot). DOT text cannot express that order: a root value set after a
 * subgraph opened, then a grandchild opened.
 *
 * @see lib/cgraph/subg.c:agsubg, localsubg
 * @see lib/cgraph/graph.c:agopen1
 * @see lib/cgraph/attr.c:agmakeattrs, agxset_
 */

import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { createGraph, type GvGraphBuilder } from './builder.js';
import { render } from '../render/public.js';

/** One probe: the builder calls, and the formats whose native output it pins. */
interface Probe {
  id: string;
  formats: readonly ('svg' | 'dot')[];
  build: () => GvGraphBuilder;
}

const BOTH = ['svg', 'dot'] as const;

function root(): GvGraphBuilder {
  return createGraph({ directed: true, name: 'G' });
}

/**
 * The builder side of each case; the comment above each probe is the DOT text
 * its fixtures were made from (the regeneration recipe is in the file header).
 */
const PROBES: readonly Probe[] = [
  {
    // digraph G { label="Root"; fontname="Courier"; style=filled; fillcolor=yellow;
    //   subgraph cluster_a { a } b }
    id: 'label-before', formats: BOTH, build: () => {
      const b = root();
      b.setAttr('label', 'Root');
      b.setAttr('fontname', 'Courier');
      b.setAttr('style', 'filled');
      b.setAttr('fillcolor', 'yellow');
      b.addSubgraph('cluster_a').addNode('a');
      b.addNode('b');
      return b;
    },
  },
  {
    // digraph G { label=<<b>R</b>>; subgraph cluster_a { a } b }
    id: 'html-label', formats: BOTH, build: () => {
      const b = root();
      b.setHtmlAttr('label', '<b>R</b>');
      b.addSubgraph('cluster_a').addNode('a');
      b.addNode('b');
      return b;
    },
  },
  {
    // digraph G { cluster=true; subgraph s { a } b; a -> b }
    id: 'cluster-attr', formats: BOTH, build: () => {
      const b = root();
      b.setAttr('cluster', 'true');
      b.addSubgraph('s').addNode('a');
      b.addEdge('a', 'b');
      return b;
    },
  },
  {
    // digraph G { rank=same; subgraph s { a; c } b; a -> b; b -> c }
    id: 'rank-same', formats: BOTH, build: () => {
      const b = root();
      b.setAttr('rank', 'same');
      const s = b.addSubgraph('s');
      s.addNode('a');
      s.addNode('c');
      b.addEdge('a', 'b');
      b.addEdge('b', 'c');
      return b;
    },
  },
  {
    // digraph G { label="R"; subgraph cluster_a { label=""; subgraph cluster_b { x } } }
    id: 'nested-override', formats: BOTH, build: () => {
      const b = root();
      b.setAttr('label', 'R');
      const a = b.addSubgraph('cluster_a', { label: '' });
      a.addSubgraph('cluster_b').addNode('x');
      return b;
    },
  },
  {
    // digraph G { subgraph cluster_t { label="Title"; subgraph cluster_w { m } } n }
    id: 'wrapper', formats: BOTH, build: () => {
      const b = root();
      const t = b.addSubgraph('cluster_t', { label: 'Title' });
      t.addSubgraph('cluster_w').addNode('m');
      b.addNode('n');
      return b;
    },
  },
  {
    // digraph G { newrank=true; label="R"; style=filled; subgraph cluster_x { a; d }
    //   a -> c -> d }
    id: 'newrank-fill', formats: ['svg'], build: () => {
      const b = root();
      b.setAttr('newrank', 'true');
      b.setAttr('label', 'R');
      b.setAttr('style', 'filled');
      const x = b.addSubgraph('cluster_x');
      x.addNode('a');
      x.addNode('d');
      b.addEdge('a', 'c');
      b.addEdge('c', 'd');
      return b;
    },
  },
];

function fixture(name: string): string {
  return readFileSync(new URL(`./__fixtures__/${name}`, import.meta.url), 'utf8');
}

/**
 * The svg without the generator comment, and with the port's line breaks in
 * `<svg>` removed: the replaces of `comparable()` in
 * src/layout/pack/sortv-unsigned.test.ts. A dot text passes through unchanged
 * but for its trailing newline.
 */
function comparable(text: string): string {
  return text
    // The generator comment names the producer: graphviz and its version, or the port.
    .replace(/<!-- Generated by[\s\S]*?-->\n/, '')
    // The port breaks `<svg>` before `viewBox` with an indent; native uses one space.
    .replace(/\n\s+viewBox/, '\n viewBox')
    // The port breaks before `xmlns`; native keeps it on the `viewBox` line.
    .replace(/\s+xmlns=/, ' xmlns=')
    .trimEnd();
}

const CASES = PROBES.flatMap((p) => p.formats.map((f) => [p.id, f, p] as const));

describe('264: a builder subgraph copies its parent graph attributes', () => {
  it.each(CASES)('draws %s -T%s as native draws its DOT text', (id, fmt, probe) => {
    const native = fixture(`agsubg-264-${id}.native-16.1.3.${fmt}`);
    const out = render(probe.build().graph, fmt, { engine: 'dot' });
    expect(comparable(out)).toBe(comparable(native));
  });

  it('getAttr on a new cluster returns the value it copied from the root', () => {
    const b = root();
    b.setAttr('label', 'Root');
    expect(b.addSubgraph('cluster_a').getAttr('label')).toBe('Root');
  });
});

describe('264: agsafeset and agsubg order, as the C probe measured it', () => {
  it('reads each label and writes -Tdot as agsafeset-order.c does', () => {
    const lines: string[] = [];
    const g = root();
    g.setAttr('label', 'R1');
    const a = g.addSubgraph('cluster_a');
    lines.push(`a (created after root label=R1) label="${a.getAttr('label')}"`);
    g.setAttr('label', 'R2');
    lines.push(`a (after root label=R2) label="${a.getAttr('label')}"`);
    const b = a.addSubgraph('cluster_b');
    lines.push(`b (created in a after R2) label="${b.getAttr('label')}"`);
    a.setAttr('label', 'A');
    const c = a.addSubgraph('cluster_c');
    lines.push(`c (created in a after a label=A) label="${c.getAttr('label')}"`);
    lines.push(`b (unchanged) label="${b.getAttr('label')}"`);
    b.addNode('x');
    c.addNode('y');
    const out = `${lines.join('\n')}\n${render(g.graph, 'dot', { engine: 'dot' })}`;
    expect(out).toBe(fixture('agsafeset-order.native-16.1.3.txt'));
  });
});
