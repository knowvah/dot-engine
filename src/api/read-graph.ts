// SPDX-License-Identifier: EPL-2.0

/**
 * A read-only view of a parsed graph: its nodes, edges, attributes and stored
 * positions, without a layout and without exposing the model classes (ADR-0007).
 * Reading everything takes time proportional to the graph's size.
 */

import type { Graph } from '../model/graph.js';
import type { Node } from '../model/node.js';
import type { Edge } from '../model/edge.js';
import { nodeAttr, nodeAttrRaw } from '../common/attr-get.js';
import { htmlValueContent, isHtmlValue } from '../common/html-string.js';
import { requireObject } from './edge-ops.js';

const POSITION_KEY = 'pos';

/**
 * The finite decimal part of C's `sscanf("%lf,%lf")`. Whitespace may come before a
 * number, not before the comma; anything may follow the second number. A hexadecimal
 * number must not be read as its leading `0`.
 */
const NUMBER = '[ \\t\\n\\v\\f\\r]*(?![+-]?0[xX])([+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:[eE][+-]?\\d+)?)';
const POSITION_RE = new RegExp(`^${NUMBER},${NUMBER}`);

/** One attribute of a node or edge. */
export interface AttributeView {
  /** The attribute's name, such as `label`. */
  readonly key: string;
  /** The value as text. For an HTML string this is the markup between `<` and `>`. */
  readonly value: string;
  /**
   * True if the value was written as `<...>`. It comes from the file, so show it as
   * text and never insert it into a page as markup.
   */
  readonly html: boolean;
}

/** One node of the graph. */
export interface NodeView {
  /**
   * The node's place in {@link GraphReader.nodes}, from 0. This identifies the node;
   * its name may not.
   */
  readonly index: number;
  /** The name as text. `"b"` and `<b>` are two nodes that are both named `b`. */
  readonly name: string;
  /** True if the name was written as `<...>`. */
  readonly htmlName: boolean;
  /**
   * The attributes set for this node: its own, and the `node [...]` defaults in force
   * when it was created. One that was never set is absent. The order is not specified.
   */
  attributes(): Iterable<AttributeView>;
  /**
   * The x and y at the start of the node's `pos`, in points, with y pointing up. Null
   * if there is no `pos` or it does not start with two finite decimal numbers.
   */
  position(): {
    /** x, in points. */ x: number;
    /** y, in points, growing upward (graphviz's frame). */ y: number;
  } | null;
}

/** One edge of the graph. */
export interface EdgeView {
  /** The edge's place in {@link GraphReader.edges}, from 0. */
  readonly index: number;
  /** The {@link NodeView.index} of the node the edge starts from. */
  readonly tail: number;
  /** The {@link NodeView.index} of the node the edge goes to. */
  readonly head: number;
  /**
   * The attributes set for this edge: its own, and the `edge [...]` defaults in force
   * when it was created. One that was never set is absent. The order is not specified.
   */
  attributes(): Iterable<AttributeView>;
}

/** A read-only view of a graph, made by {@link readGraph}. */
export interface GraphReader {
  /** True for `digraph`, false for `graph`. */
  readonly directed: boolean;
  /** The number of nodes now in the graph. */
  readonly nodeCount: number;
  /** The number of edges now in the graph. */
  readonly edgeCount: number;
  /** The nodes in the order they were created. */
  nodes(): Iterable<NodeView>;
  /** The edges in the order they were created. */
  edges(): Iterable<EdgeView>;
}

/** An iterable that starts from the beginning each time it is iterated. */
function restartable<T>(start: () => Iterator<T>): Iterable<T> {
  return { [Symbol.iterator]: start };
}

function plainText(text: string): string {
  return isHtmlValue(text) ? htmlValueContent(text) : text;
}

function attributeView(key: string, value: string): AttributeView {
  return { key, value: plainText(value), html: isHtmlValue(value) };
}

/**
 * Read the start of a `pos` value as C does, or null.
 * @see lib/neatogen/neatoinit.c:user_pos
 * @internal
 */
export function parsePosition(text: string): { x: number; y: number } | null {
  const match = POSITION_RE.exec(text);
  if (match === null) return null;
  const x = Number(match[1]);
  const y = Number(match[2]);
  return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
}

/** The keys that {@link nodeAttr} can answer for this node, each once. */
function nodeKeys(node: Node, graph: Graph): Set<string> {
  const keys = new Set(node.attrs.keys());
  const defaults = node.nodeDefaultsSnapshot !== undefined
    ? [node.nodeDefaultsSnapshot]
    : [graph.nodeDefaults, graph.root.nodeDefaults];
  for (const scope of defaults) {
    for (const key of scope.keys()) keys.add(key);
  }
  return keys;
}

function* nodeAttributes(node: Node, graph: Graph): Generator<AttributeView> {
  for (const key of nodeKeys(node, graph)) {
    // Every key comes from a map that nodeAttrRaw reads, so there is always a value.
    yield attributeView(key, nodeAttrRaw(node, graph, key) as string);
  }
}

function* edgeAttributes(edge: Edge): Generator<AttributeView> {
  for (const [key, value] of edge.attrs) yield attributeView(key, value);
}

function nodeView(node: Node, index: number, graph: Graph): NodeView {
  return {
    index,
    name: plainText(node.name),
    htmlName: isHtmlValue(node.name),
    attributes: () => restartable(() => nodeAttributes(node, graph)),
    position: () => parsePosition(plainText(nodeAttr(node, graph, POSITION_KEY) ?? '')),
  };
}

function* nodeViews(graph: Graph): Generator<NodeView> {
  let index = 0;
  for (const node of graph.nodes.values()) yield nodeView(node, index++, graph);
}

/**
 * Numbers the nodes on every call, so that a graph that grew since the last read is
 * still read correctly. Both ends of an edge are always nodes of the edge's graph.
 */
function* edgeViews(graph: Graph): Generator<EdgeView> {
  const indices = new Map<Node, number>();
  for (const node of graph.nodes.values()) indices.set(node, indices.size);
  let index = 0;
  for (const edge of graph.edges) {
    yield {
      index: index++,
      tail: indices.get(edge.tail) as number,
      head: indices.get(edge.head) as number,
      attributes: () => restartable(() => edgeAttributes(edge)),
    };
  }
}

/**
 * Read the nodes, edges, attributes and stored positions of a graph, without laying
 * it out.
 *
 * The view is live: it shows the graph as it is when you read it. In particular,
 * `render(graph, 'dot')` stores the layout in the graph, so a read after it returns the
 * new `pos`, `width` and `height`. Do not change the graph while iterating over it.
 *
 * @param graph a graph from `parse()` or a builder's `.graph`
 * @throws {TypeError} `ERR_INVALID_ARG_TYPE` if `graph` is not an object
 * @example
 * const reader = readGraph(parse('digraph { a [pos="1,2"]; a -> b }'));
 * for (const node of reader.nodes()) console.log(node.name, node.position());
 */
export function readGraph(graph: Graph): GraphReader {
  requireObject('graph', graph);
  return {
    directed: graph.kind === 'directed' || graph.kind === 'strict-directed',
    get nodeCount() { return graph.nodes.size; },
    get edgeCount() { return graph.edges.length; },
    nodes: () => restartable(() => nodeViews(graph)),
    edges: () => restartable(() => edgeViews(graph)),
  };
}
