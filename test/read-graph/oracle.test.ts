// SPDX-License-Identifier: EPL-2.0

/**
 * Compares `readGraph` with what Graphviz itself reports for the same DOT text.
 * expected.json holds Graphviz's answers; regenerate.mjs writes it.
 */

import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { parse, readGraph } from '../../src/index.js';
import type { AttributeView } from '../../src/index.js';
import { ORACLE_VERSION } from '../corpus/oracle-paths.mjs';

interface Contents {
  directed: boolean;
  nodes: {
    name: string;
    htmlName: boolean;
    attributes: AttributeView[];
    position: { x: number; y: number } | null;
  }[];
  edges: { tail: number; head: number; attributes: AttributeView[] }[];
}

interface Expected {
  graphviz: string;
  cases: (Contents & { id: string; dot: string })[];
}

/**
 * The one case where the port is known to differ. In C an edge's `key` is its name, so
 * writing it twice gives one edge; this port's parser keeps `key` as an attribute and
 * makes two. See plans/read-graph-api/known-differences.md.
 */
const REPEATED_KEY = 'repeated edge key';

const expected = JSON.parse(readFileSync(new URL('./expected.json', import.meta.url), 'utf8')) as Expected;

/**
 * Attributes by key, without empty ones: C reports "" for an attribute that was never
 * set, where the reader reports nothing (ADR-0007).
 */
function comparable(attributes: Iterable<AttributeView>): Record<string, [string, boolean]> {
  const set = [...attributes].filter(({ value }) => value !== '');
  return Object.fromEntries(set.map(({ key, value, html }) => [key, [value, html]]));
}

function fromGraphviz({ directed, nodes, edges }: Contents) {
  return {
    directed,
    nodes: nodes.map((node) => ({ ...node, attributes: comparable(node.attributes) })),
    edges: edges.map((edge) => ({ ...edge, attributes: comparable(edge.attributes) })),
  };
}

function fromReader(dot: string) {
  const reader = readGraph(parse(dot));
  return {
    directed: reader.directed,
    nodes: [...reader.nodes()].map((node) => ({
      name: node.name,
      htmlName: node.htmlName,
      attributes: comparable(node.attributes()),
      position: node.position(),
    })),
    edges: [...reader.edges()].map((edge) => ({
      tail: edge.tail,
      head: edge.head,
      attributes: comparable(edge.attributes()),
    })),
  };
}

describe('readGraph against Graphviz', () => {
  it('uses answers from the current oracle', () => {
    expect(expected.graphviz).toBe(ORACLE_VERSION);
  });

  it.each(expected.cases.filter(({ id }) => id !== REPEATED_KEY))('$id', (wanted) => {
    expect(fromReader(wanted.dot)).toEqual(fromGraphviz(wanted));
  });

  it(`${REPEATED_KEY}: still differs, as documented`, () => {
    const wanted = expected.cases.find(({ id }) => id === REPEATED_KEY);
    if (wanted === undefined) throw new Error(`expected.json has no case "${REPEATED_KEY}"`);
    expect(fromGraphviz(wanted).edges).toEqual([
      { tail: 0, head: 1, attributes: { z: ['2', false] } },
      { tail: 0, head: 1, attributes: {} },
    ]);
    expect(fromReader(wanted.dot).edges).toEqual([
      { tail: 0, head: 1, attributes: { key: ['k', false] } },
      { tail: 0, head: 1, attributes: { key: ['k', false], z: ['2', false] } },
      { tail: 0, head: 1, attributes: {} },
    ]);
  });
});
