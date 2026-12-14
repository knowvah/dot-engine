// SPDX-License-Identifier: EPL-2.0

/**
 * AST node types emitted by the Peggy-generated DOT parser.
 *
 * @see src/parser/dot.pegjs
 * @see lib/cgraph/grammar.y
 */

/** @see lib/cgraph/grammar.y:cons_attr, appendattr */
export interface AttrPair {
  readonly key: string;
  readonly value: string;
}

/** @see lib/cgraph/grammar.y:cons_node */
export interface NodeId {
  readonly id: string;
  readonly port: string | null;
  readonly compass: string | null;
}

/** @see lib/cgraph/grammar.y:endnode (a `nodelist` and its attributes) */
export interface NodeStmt {
  readonly type: 'node';
  readonly ids: NodeId[];
  readonly attrs: AttrPair[];
}

/** One side of an edge operator. @see lib/cgraph/grammar.y:getedgeitems, cons_list, cons_subg */
export type Endpoint = NodeId[] | SubgraphBody;

export interface EdgeStmt {
  readonly type: 'edge';
  readonly nodes: Endpoint[];
  readonly attrs: AttrPair[];
}

export interface AttrStmt {
  readonly type: 'attr';
  readonly target: 'graph' | 'node' | 'edge';
  readonly attrs: AttrPair[];
}

export interface AssignStmt {
  readonly type: 'assign';
  readonly key: string;
  readonly value: string;
}

/** A subgraph, as the end of an edge or as a statement. */
export interface SubgraphBody {
  readonly type: 'subgraph';
  readonly id: string | null;
  readonly stmts: ParsedStmt[];
}

/** A subgraph that is a statement by itself, with the attributes after it. */
export interface SubgraphStmt extends SubgraphBody {
  readonly attrs: AttrPair[];
}

export type ParsedStmt =
  | NodeStmt
  | EdgeStmt
  | AttrStmt
  | AssignStmt
  | SubgraphStmt;

export interface ParsedGraph {
  readonly type: 'graph';
  readonly strict: boolean;
  readonly directed: boolean;
  readonly id: string | null;
  readonly stmts: ParsedStmt[];
  /** Offset just past the closing brace; the parser ignores input after it. */
  readonly end: number;
}
