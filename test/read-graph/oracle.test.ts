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
  attributes: AttributeView[];
  nodes: {
    name: string;
    htmlName: boolean;
    attributes: AttributeView[];
    position: { x: number; y: number } | null;
  }[];
  edges: { tail: number; head: number; attributes: AttributeView[] }[];
  subgraphs: { name: string; parent: number | null; attributes: AttributeView[] }[];
}

interface Expected {
  graphviz: string;
  cases: (Contents & { id: string; dot: string })[];
}

const expected = JSON.parse(readFileSync(new URL('./expected.json', import.meta.url), 'utf8')) as Expected;

/**
 * Attributes by key, without empty ones: C reports "" for an attribute that was never
 * set, where the reader reports nothing (ADR-0007).
 */
function comparable(attributes: Iterable<AttributeView>): Record<string, [string, boolean]> {
  const set = [...attributes].filter(({ value }) => value !== '');
  return Object.fromEntries(set.map(({ key, value, html }) => [key, [value, html]]));
}

function fromGraphviz({ directed, attributes, nodes, edges, subgraphs }: Contents) {
  return {
    directed,
    attributes: comparable(attributes),
    nodes: nodes.map((node) => ({ ...node, attributes: comparable(node.attributes) })),
    edges: edges.map((edge) => ({ ...edge, attributes: comparable(edge.attributes) })),
    subgraphs: subgraphs.map((sub) => ({ ...sub, attributes: comparable(sub.attributes) })),
  };
}

function fromReader(dot: string) {
  const reader = readGraph(parse(dot));
  return {
    directed: reader.directed,
    attributes: comparable(reader.attributes()),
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
    subgraphs: [...reader.subgraphs()].map((sub) => ({
      name: sub.name,
      parent: sub.parent,
      attributes: comparable(sub.attributes()),
    })),
  };
}

describe('readGraph against Graphviz', () => {
  it('uses answers from the current oracle', () => {
    expect(expected.graphviz).toBe(ORACLE_VERSION);
  });

  it.each(expected.cases)('$id', (wanted) => {
    expect(fromReader(wanted.dot)).toEqual(fromGraphviz(wanted));
  });
});
