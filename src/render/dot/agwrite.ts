// SPDX-License-Identifier: EPL-2.0

/**
 * The agwrite serializer — write.c's graph/subgraph/node/edge emission, shared
 * verbatim by `-Tdot` and `-Txdot`.
 *
 * The walk and the layout of the text are here, one method per C function. Which
 * default statements and subgraphs print is in graph-dict.ts, which values of a
 * node or an edge do is in obj-record.ts, and the order and spelling of one
 * `name=value` is in dict-entry.ts. The renderer supplies `xdotRun`, from which
 * write-back.ts computes the values C stored before it called agwrite.
 *
 * @see lib/cgraph/write.c
 */

import type { AttrKind, Graph } from '../../model/graph.js';
import { buildOutEdgeIndex, type Node } from '../../model/node.js';
import type { Edge } from '../../model/edge.js';
import { agstrcanon, agstrcanonText } from '../agstrcanon.js';
import { isHtmlValue, textOf } from '../../common/html-string.js';
import { xdotId } from './xdot-ops.js';
import { edgeConnector, isDirected } from './attrs.js';
import { EDGE_DICT, NODE_DICT, dictEntries, graphDict, irrelevantSubgraph } from './graph-dict.js';
import { isAnonymous } from '../../model/cgraph-ops.js';
import { withLinelength } from './agwrite-linelength.js';
import { nodesInSeq } from '../../layout/dot/decomp.js';
import type { SerCtx, WriteScope } from './types.js';
import {
  HEADPORT, TAILPORT, edgeDefaultsAt, edgeEntries, edgeKey, nodeDefaultsAt, nodeRecord, nondefaultEntries, notDefaultAttrs,
  type Values,
} from './obj-record.js';
import { entryText, sortEntries, type DictEntry } from './dict-entry.js';
import { storedGraphAttrs, type StoredGraphAttrs, type XdotRun } from './write-back.js';

/** write.c's serializer half of the dot/xdot renderer. @see lib/cgraph/write.c */
export abstract class DotWriterBase {
  /** What this render drew, or undefined in a format that stores no draw strings. */
  protected abstract xdotRun(): XdotRun | undefined;

  /** What the last {@link serialize} laid over the graphs, for the write-back to set. */
  protected stored: StoredGraphAttrs | undefined;
  /** The subgraphs the last {@link serialize} left out, for json to pair the others. */
  protected omitted: ReadonlySet<Graph> = new Set();
  /** The edges of the last {@link serialize}, one per edge statement, for json to pair. */
  protected edgesWritten: readonly Edge[] = [];

  /**
   * Serialize the whole laid-out graph to xdot DOT text — a faithful port of
   * cgraph's agwrite (lib/cgraph/write.c). Recurses the subgraph tree
   * (write_subgs/write_body). A node is scoped to the subgraph(s) it belongs
   * to via preorder numbers (write_node_test), and is re-emitted bare (no
   * attrs) on any scope after the first (attrs_written). An edge is written
   * once: each body pends its out-edges during the node walk and writes them
   * after it in creation order (write_edges), and an edge already written is
   * never pended again, so no later scope re-declares it (graphviz 16.1.1).
   * @see lib/cgraph/write.c:agwrite
   * @see lib/cgraph/write.c:before_write
   */
  protected serialize(g: Graph): string {
    const run = this.xdotRun();
    const ctx: SerCtx = {
      out: [],
      preorder: new Map<Graph, number>(),
      nodeLW: new Map<Node, number>(),
      edgesTodo: new Map<number, Edge>(),
      edgesDone: new Set<number>(),
      edgesWritten: [],
      attrsWritten: new Set<Node | Edge>(),
      htmlNames: g.root.htmlAttrNames,
      stored: storedGraphAttrs(g, run),
      omitted: new Set<Graph>(),
      run,
      nodeRecords: new Map<Node, Values>(),
      rootNodeDefaults: nodeDefaultsAt(g.root),
      level: 0,
    };
    this.stored = ctx.stored;
    this.omitted = ctx.omitted;
    this.edgesWritten = ctx.edgesWritten;
    this.subgdfs(g, 1, ctx.preorder);
    return withLinelength(g, () => {
      this.writeHdr(g, true, ctx);
      this.writeBody(g, ctx);
      this.writeTrl(ctx);
      return ctx.out.join('');
    });
  }

  /** Preorder-number the subgraph tree. @see write.c:subgdfs */
  private subgdfs(g: Graph, ix: number, preorder: Map<Graph, number>): number {
    let ix0 = ix;
    preorder.set(g, ix0);
    for (const sub of g.subgraphs.values()) ix0 = this.subgdfs(sub, ix0, preorder);
    return ix0 + 1;
  }

  /** @see lib/cgraph/write.c:indent */
  private indent(ctx: SerCtx): string {
    return '\t'.repeat(ctx.level);
  }

  /** @see write.c:write_hdr */
  private writeHdr(g: Graph, top: boolean, ctx: SerCtx): void {
    if (top) {
      const strict = g.kind === 'strict-directed' || g.kind === 'strict-undirected' ? 'strict ' : '';
      const kw = isDirected(g) ? 'digraph' : 'graph';
      // The root's name is '' both when it has none (agnameof: `%1`, not
      // printed) and when it is named `""` (printed as `""`).
      const nm = isAnonymous(g) ? '' : xdotId(g.name) + ' ';
      ctx.out.push(strict + kw + ' ' + nm + '{\n');
      ctx.level++;
    } else {
      const nm = isAnonymous(g) ? '' : 'subgraph ' + xdotId(g.name) + ' ';
      ctx.out.push(this.indent(ctx) + nm + '{\n');
      ctx.level++;
    }
    this.writeDicts(g, top, ctx);
  }

  /**
   * Emit this scope's `graph` / `node` / `edge` default statements, in that
   * order. @see lib/cgraph/write.c:write_dicts
   */
  private writeDicts(g: Graph, top: boolean, ctx: SerCtx): void {
    this.writeDict('graph', dictEntries(g, top, graphDict(ctx.stored)), ctx);
    this.writeDict('node', dictEntries(g, top, NODE_DICT), ctx);
    this.writeDict('edge', dictEntries(g, top, EDGE_DICT), ctx);
  }

  /** The entries in dictionary order, one per line at the current level. */
  private entryList(kind: AttrKind, entries: readonly DictEntry[], ctx: SerCtx): string {
    const html = ctx.htmlNames?.[kind];
    return sortEntries(entries).map((e) => entryText(e, html?.has(e.name))).join(',\n' + this.indent(ctx));
  }

  /**
   * One `<name> [...]` default statement. Entries are emitted in **strcmp order
   * of attribute name**: cgraph's attribute dicts are `Dttree`s keyed on
   * `Agsym_t.name` with a NULL comparf (attr.c:AgDataDictDisc), so `dtfirst`/`dtnext` walk
   * them sorted — the oracle's `graph [bb, rankdir]` and `[height, pos, width]`.
   *
   * Layout mirrors write_dict exactly: a single entry stays on one line, and two
   * or more break after each `,` with the body indented one level deeper and the
   * closing `];` back at the statement's own level.
   *
   * Which entries print is `dictEntries`' part of write_dict.
   *
   * @see lib/cgraph/write.c:write_dict
   */
  private writeDict(name: AttrKind, parts: DictEntry[], ctx: SerCtx): void {
    if (parts.length === 0) return;
    ctx.out.push(this.indent(ctx) + name + ' [');
    ctx.level++;
    ctx.out.push(this.entryList(name, parts, ctx));
    ctx.level--;
    if (parts.length > 1) ctx.out.push('\n' + this.indent(ctx));
    ctx.out.push('];\n');
  }

  /**
   * One object's `[...]` attribute block, or '' when it has no attributes.
   * Entries sort strcmp like every dict (attr.c:AgDataDictDisc). Layout is
   * write_nondefault_attrs, which differs from write_dict in two ways: the block
   * opens with a literal TAB before `[`, and the closing `]` follows the last
   * value directly — there is no newline+indent before it. An edge's `key` is
   * not a dictionary entry: write_edge_name prints it first, when not empty.
   * @see lib/cgraph/write.c:write_nondefault_attrs, write_edge_name
   */
  private objAttrBlock(kind: AttrKind, entries: DictEntry[], ctx: SerCtx, key = ''): string {
    if (entries.length === 0 && key === '') return '';
    ctx.level++;
    const parts = key === '' ? [] : [`key=${agstrcanon(key)}`];
    if (entries.length > 0) parts.push(this.entryList(kind, entries, ctx));
    const body = parts.join(',\n' + this.indent(ctx));
    ctx.level--;
    return '\t[' + body + ']';
  }

  /** @see write.c:write_trl */
  private writeTrl(ctx: SerCtx): void {
    ctx.level--;
    ctx.out.push(this.indent(ctx) + '}\n');
  }

  /** @see write.c:write_subgs */
  private writeSubgs(g: Graph, ctx: SerCtx): void {
    for (const sub of g.subgraphs.values()) {
      if (irrelevantSubgraph(sub, ctx.stored)) {
        ctx.omitted.add(sub);
        this.writeSubgs(sub, ctx);
      } else {
        this.writeHdr(sub, false, ctx);
        this.writeBody(sub, ctx);
        this.writeTrl(ctx);
      }
    }
  }

  /** Subgraphs, then this scope's nodes, then the edges the node walk pended.
   *  The walk still writes an out-edge's head node right after its tail, but
   *  the edge itself waits for writeEdges unless an earlier body wrote it.
   *  @see lib/cgraph/write.c:write_body */
  private writeBody(g: Graph, ctx: SerCtx): void {
    this.writeSubgs(g, ctx);
    // agfstnode/agnxtnode walk a subgraph's node set in AGSEQ (root creation)
    // order, NOT the order nodes were added to this subgraph, so a node first
    // referenced by an earlier edge is emitted before one declared above it in
    // the subgraph's own text. @see lib/cgraph/node.c:43 · decomp.ts nodesInSeq
    const scope = this.openScope(g);
    const outEdges = buildOutEdgeIndex(g);
    for (const n of nodesInSeq(g)) {
      if (this.writeNodeTest(scope, n, ctx)) this.writeNode(scope, n, ctx);
      let prev: Node = n;
      for (const e of outEdges.get(n) ?? []) {
        if (prev !== e.head && this.writeNodeTest(scope, e.head, ctx)) {
          this.writeNode(scope, e.head, ctx);
          prev = e.head;
        }
        // pend this edge to be emitted later
        if (!ctx.edgesDone.has(e.seq)) ctx.edgesTodo.set(e.seq, e);
      }
    }
    // flush pending edges to the output
    this.writeEdges(scope, ctx);
  }

  /** What the statements of `g`'s body depend on, read once for the body. */
  private openScope(g: Graph): WriteScope {
    return {
      g,
      nodeDefaults: nodeDefaultsAt(g),
      edgeDefaults: edgeDefaultsAt(g),
      linked: new Set(g.edges.flatMap((e) => [e.tail, e.head])),
    };
  }

  /** Write the pending edges in ascending `Edge.seq` (the C walks a Dtoset
   *  keyed on AGSEQ), mark each done, and empty the set for the next body.
   *  @see lib/cgraph/write.c:write_edges, copy, cmp */
  private writeEdges(scope: WriteScope, ctx: SerCtx): void {
    const seqs = [...ctx.edgesTodo.keys()].sort((a, b) => a - b);
    for (const seq of seqs) {
      this.writeEdge(scope, ctx.edgesTodo.get(seq)!, ctx);
      ctx.edgesDone.add(seq);
      ctx.edgesWritten.push(ctx.edgesTodo.get(seq)!);
    }
    ctx.edgesTodo.clear();
  }

  /**
   * Whether a node gets a statement in this scope: none was written here or in
   * a subgraph of it, and the node has no edge here or a value that is not the
   * root's default. The other nodes appear in their edges' statements only.
   * Cluster nodes (fdp compound proxies, ND_clustnode) are never declared:
   * C's write_plain/writenodeandport suppress them. @see lib/common/output.c:146
   * @see lib/cgraph/write.c:write_node_test
   */
  private writeNodeTest(scope: WriteScope, n: Node, ctx: SerCtx): boolean {
    if (n.info.clustnode) return false;
    if ((ctx.nodeLW.get(n) ?? 0) >= ctx.preorder.get(scope.g)!) return false;
    return !scope.linked.has(n) || notDefaultAttrs(this.recordOf(n, ctx), ctx.rootNodeDefaults);
  }

  /** A node's record, built once: every scope the node is in tests it. @see obj-record.ts nodeRecord */
  private recordOf(n: Node, ctx: SerCtx): Values {
    let record = ctx.nodeRecords.get(n);
    if (record === undefined) ctx.nodeRecords.set(n, (record = nodeRecord(n, ctx.run)));
    return record;
  }

  /** Emitted node name: a cluster node's synthetic `__i:<cluster>` id is written
   *  as the cluster name it stands for. @see lib/common/output.c:114 */
  private emitNodeName(n: Node): string {
    if (n.info.clustnode) {
      const i = n.name.indexOf(':');
      if (i >= 0) return n.name.slice(i + 1);
    }
    return n.name;
  }

  /** @see write.c:write_node */
  private writeNode(scope: WriteScope, n: Node, ctx: SerCtx): void {
    let s = this.indent(ctx) + xdotId(this.emitNodeName(n));
    if (!ctx.attrsWritten.has(n)) {
      s += this.objAttrBlock('node', nondefaultEntries(this.recordOf(n, ctx), scope.nodeDefaults), ctx);
      ctx.attrsWritten.add(n);
    }
    ctx.out.push(s + ';\n');
    ctx.nodeLW.set(n, ctx.preorder.get(scope.g)!);
  }

  /**
   * The `:port` / `:port:compass` suffix C writes after an endpoint name.
   *
   * These are NOT ordinary attributes on the way out: write_nondefault_attrs
   * skips the tailport/headport symbols precisely because
   * this function re-emits them as endpoint syntax, so an edge parsed from
   * `A:f0:ne -> B` round-trips through the port syntax rather than through a
   * `tailport="f0:ne"` attribute.
   *
   * The value is the edge's own record value. A default declared after the edge
   * is not its port. An html-like value is canonicalized whole; a plain one
   * splits on its FIRST `:` (strchr) so the port and the compass point are
   * canonicalized separately.
   * @see lib/cgraph/write.c:write_port
   */
  private portSuffix(e: Edge, key: typeof TAILPORT | typeof HEADPORT): string {
    const val = e.attrs.getRaw(key);
    if (val === undefined || textOf(val) === '') return '';
    if (isHtmlValue(val)) return ':' + agstrcanon(val);
    const i = val.indexOf(':');
    if (i < 0) return ':' + agstrcanonText(val);
    return ':' + agstrcanonText(val.slice(0, i)) + ':' + agstrcanonText(val.slice(i + 1));
  }

  /** One edge statement. The C's `else` arm (write_edge_name: a bare `[key=…]`
   *  for an edge whose attributes were already written) is not ported: since
   *  16.1.1 edges_done makes write_body write each edge once per agwrite, and
   *  before_write's set_attrwf clears every flag first, so the arm cannot run.
   *  The attrsWritten gate stays, as the C's `if (!attrs_written(e))` does.
   *  @see lib/cgraph/write.c:write_edge */
  private writeEdge(scope: WriteScope, e: Edge, ctx: SerCtx): void {
    const conn = edgeConnector(isDirected(scope.g));
    let s = this.indent(ctx) + xdotId(this.emitNodeName(e.tail)) +
      this.portSuffix(e, TAILPORT) + ' ' + conn + ' ' +
      xdotId(this.emitNodeName(e.head)) + this.portSuffix(e, HEADPORT);
    if (!ctx.attrsWritten.has(e)) {
      const defaults = scope.edgeDefaults;
      s += this.objAttrBlock('edge', edgeEntries(e, ctx.run, defaults), ctx, edgeKey(e));
      ctx.attrsWritten.add(e);
    }
    ctx.out.push(s + ';\n');
  }
}
