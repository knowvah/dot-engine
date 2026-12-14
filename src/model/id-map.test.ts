// SPDX-License-Identifier: EPL-2.0
/**
 * The id map of a root graph (issue #321). The numbers are the ones native
 * prints: `plans/issue-321-cgraph-names-audit/harness/api/` for a built graph,
 * `src/parser/builder-local-names.test.ts` for a parsed one.
 * @see lib/cgraph/id.c
 * @see lib/cgraph/imap.c
 */
import { describe, expect, it } from 'vitest';
import { addEdge, createGraph } from '../api/index.js';
import { parse } from '../parser/index.js';
import { agnode, agsubg } from './cgraph-ops.js';
import { IdMap } from './id-map.js';
import type { Node } from './node.js';

describe('IdMap', () => {
  it('hands out odd ids from 1', () => {
    const ids = new IdMap();
    expect([ids.nextAnonId(), ids.nextAnonId(), ids.nextAnonId()]).toEqual([1, 3, 5]);
  });

  it('finds a recorded name and takes no new id for it', () => {
    const ids = new IdMap();
    expect(ids.localId('node', '%x', true)).toBe(1);
    expect(ids.localId('node', '%x', true)).toBe(1);
    expect(ids.nextAnonId()).toBe(3);
  });

  it('reports an unknown name without create, and records nothing', () => {
    const ids = new IdMap();
    expect(ids.localId('edge', '%x', false)).toBeNull();
    expect(ids.holds('edge', '%x')).toBe(false);
    expect(ids.nextAnonId()).toBe(1);
  });

  it('keeps one map per kind', () => {
    const ids = new IdMap();
    expect(ids.localId('node', '%x', true)).toBe(1);
    expect(ids.localId('graph', '%x', true)).toBe(3);
    expect(ids.localId('edge', '%x', true)).toBe(5);
    expect(ids.localId('node', '%x', false)).toBe(1);
  });

  it('forgets every name, not the counter, at the end of a parse', () => {
    const ids = new IdMap();
    ids.localId('node', '%x', true);
    ids.localId('graph', '%g', true);
    ids.clearLocalNames();
    expect(ids.holds('node', '%x')).toBe(false);
    expect(ids.holds('graph', '%g')).toBe(false);
    expect(ids.localId('node', '%x', true)).toBe(5);
  });
});

describe('a built graph records its % names', () => {
  it('numbers subgraphs, nodes and edges as api-names.c does', () => {
    const g = createGraph({ name: 'G', directed: true }).graph;
    agsubg(g, '%a', true);
    agsubg(g, '%b', true);
    expect(g.ids.localId('graph', '%a', false)).toBe(1);
    expect(g.ids.localId('graph', '%b', false)).toBe(3);
    g.ids.nextAnonId(); // the two nameless subgraphs, %5 and %7
    g.ids.nextAnonId();
    const x = agnode(g, '%x', true) as Node;
    const y = agnode(g, 'y', true) as Node;
    const n = agnode(g, null, true) as Node;
    expect([x.name, n.name]).toEqual(['%x', '%11']);
    addEdge(g, x, y, '%k');
    addEdge(g, x, y);
    addEdge(g, x, n, '%k');
    expect(g.ids.localId('edge', '%k', false)).toBe(13);
    expect(g.ids.nextAnonId()).toBe(17);
  });

  it('gives a nameless root the first id, and records a % root name', () => {
    expect(createGraph().graph.ids.nextAnonId()).toBe(3);
    expect(createGraph({ name: '' }).graph.ids.nextAnonId()).toBe(1);
    const named = createGraph({ name: '%foo' }).graph;
    expect(named.ids.localId('graph', '%foo', false)).toBe(1);
  });

  it('is one map for the root and every graph below it', () => {
    const g = createGraph({ name: 'G' }).graph;
    const sub = agsubg(g, 'a', true)!;
    expect(agsubg(sub, 'b', true)!.ids).toBe(g.ids);
    expect(sub.ids).toBe(g.ids);
  });

  it('passes over an id whose text is already a node name', () => {
    const g = createGraph({ name: 'G' }).graph;
    agnode(g, '%3', true);
    expect((agnode(g, null, true) as Node).name).toBe('%5');
  });
});

describe('a parsed graph', () => {
  it('holds no local name after the parse', () => {
    const g = parse('digraph "%r" { subgraph "%a" { x } subgraph "%b" { y } }');
    expect(['%r', '%a', '%b'].map((n) => g.ids.holds('graph', n))).toEqual([false, false, false]);
    expect([...g.subgraphs.keys()]).toEqual(['%3', '%5']);
  });

  it('names a nameless layout node after the ids the parse took', () => {
    const g = parse('digraph G { {a} b -> c }');
    expect((agnode(g, null, true) as Node).name).toBe('%5');
  });
});
