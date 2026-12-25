// SPDX-License-Identifier: EPL-2.0
//
// Output-layer support, ported from lib/common/emit.c (parse_layers,
// layer_index, selectedLayer, node_in_layer, edge_in_layer, clust_in_layer).
// A graph with a `layers="a:b:c"` attribute renders once per layer; each
// node/edge/cluster appears only in the layers it belongs to (its `layer`
// attribute, or all layers when it has none; a cluster with none follows its
// nodes). All of this is inert unless numLayers > 1.

import { agwarningf } from './agerr.js';
import type { Graph } from '../model/graph.js';
import type { Node } from '../model/node.js';
import type { Edge } from '../model/edge.js';
import { agGraphAttr } from '../model/cgraph-ops.js';
import { graphAttrInherited } from './attr-get.js';

/** @see lib/common/const.h:82-83 */
const DEFAULT_LAYERSEP = ':\t ';
const DEFAULT_LAYERLISTSEP = ',';

/** Parsed layer configuration for a graph. */
export interface LayerInfo {
  /** Index 0 is the inferred (unnamed) entry; 1..numLayers are the names. */
  layerIDs: (string | null)[];
  numLayers: number;
  sep: string;
  listSep: string;
  /**
   * C `gvc->layerlist`: `[count, l1, …, lcount, numLayers + 1]` from the
   * `layerselect` attribute, or null when absent or matching no layer.
   */
  layerList: number[] | null;
}

/** Split `s` on any character in the `delims` set, dropping empty tokens
 * (mirrors C strtok over a delimiter set). */
function splitOnSet(s: string, delims: string): string[] {
  if (delims === '') return s === '' ? [] : [s];
  const cls = '[' + delims.replace(/[\\\]^-]/g, '\\$&') + ']';
  return s.split(new RegExp(cls)).filter((x) => x.length > 0);
}

/**
 * `agget` of a graph attribute: a name declared anywhere but not set here reads
 * as "", so `subgraph { layers=x }` leaves the root with an empty layer list.
 * @see lib/cgraph/attr.c:agget
 */
function agget(g: Graph, name: string): string | undefined {
  return graphAttrInherited(g, name) ?? agGraphAttr(g, name);
}

/**
 * The two separator sets. A character in both leaves no list separator.
 * An attribute declared empty is an empty set, not the default.
 * @see lib/common/emit.c:parse_layers
 */
function layerSeparators(g: Graph): { sep: string; listSep: string } {
  const sep = agget(g, 'layersep') ?? DEFAULT_LAYERSEP;
  const listSep = agget(g, 'layerlistsep') ?? DEFAULT_LAYERLISTSEP;
  const shared = [...sep].find((c) => listSep.includes(c));
  if (shared === undefined) return { sep, listSep };
  agwarningf(
    `The character '${shared}' appears in both the layersep and layerlistsep attributes - layerlistsep ignored.`,
  );
  return { sep, listSep: '' };
}

/**
 * The graph's layers. Without a `layers` attribute there is one unnamed layer;
 * with one that names none (`layers=""`) there are zero, and nothing is drawn.
 * @see lib/common/emit.c:init_layering, parse_layers
 */
export function initLayering(g: Graph): LayerInfo {
  const p = agget(g, 'layers');
  if (p === undefined) {
    return { layerIDs: [], numLayers: 1, sep: DEFAULT_LAYERSEP, listSep: DEFAULT_LAYERLISTSEP, layerList: null };
  }
  const { sep, listSep } = layerSeparators(g);
  const toks = splitOnSet(p, sep);
  const info: LayerInfo = { layerIDs: [null, ...toks], numLayers: toks.length, sep, listSep, layerList: null };
  const sel = agget(g, 'layerselect');
  if (sel !== undefined && sel !== '') info.layerList = parseLayerselect(info, sel);
  return info;
}

function isNaturalNumber(s: string): boolean {
  return /^[0-9]+$/.test(s);
}

/** @see lib/common/emit.c:layer_index */
function layerIndex(info: LayerInfo, str: string, all: number): number {
  if (str === 'all') return all;
  if (isNaturalNumber(str)) return parseInt(str, 10);
  for (let i = 1; i <= info.numLayers; i++) {
    if (info.layerIDs[i] === str) return i;
  }
  return -1;
}

/** Match one comma-part: a single layer or a `sep`-range. */
function partSelects(info: LayerInfo, layerNum: number, part: string): boolean {
  const ws = splitOnSet(part, info.sep);
  if (ws.length === 0) return false;
  if (ws.length >= 2) {
    let n0 = layerIndex(info, ws[0]!, 0);
    let n1 = layerIndex(info, ws[1]!, info.numLayers);
    if (n0 < 0 && n1 < 0) return false;
    if (n0 > n1) [n0, n1] = [n1, n0];
    return n0 <= layerNum && layerNum <= n1;
  }
  return layerIndex(info, ws[0]!, layerNum) === layerNum;
}

/** @see lib/common/emit.c:957 selectedLayer */
export function selectedLayer(info: LayerInfo, layerNum: number, spec: string): boolean {
  for (const part of splitOnSet(spec, info.listSep)) {
    if (partSelects(info, layerNum, part)) return true;
  }
  return false;
}

/** All edges incident to `n` (either endpoint). */
function incidentEdges(n: Node, g: Graph): Edge[] {
  return g.edges.filter((e) => e.tail === n || e.head === n);
}

/** @see lib/common/emit.c:1585 node_in_layer */
export function nodeInLayer(info: LayerInfo, layerNum: number, n: Node, g: Graph): boolean {
  if (info.numLayers <= 1) return true;
  const pn = n.attrs.get('layer') ?? '';
  if (selectedLayer(info, layerNum, pn)) return true;
  if (pn !== '') return false;
  const edges = incidentEdges(n, g);
  if (edges.length === 0) return true;
  return edges.some((e) => {
    const pe = e.attrs.get('layer') ?? '';
    return pe === '' || selectedLayer(info, layerNum, pe);
  });
}

/** @see lib/common/emit.c:1604 edge_in_layer */
export function edgeInLayer(info: LayerInfo, layerNum: number, e: Edge): boolean {
  if (info.numLayers <= 1) return true;
  const pe = e.attrs.get('layer') ?? '';
  if (selectedLayer(info, layerNum, pe)) return true;
  if (pe !== '') return false;
  return [e.tail, e.head].some((n) => {
    const pn = n.attrs.get('layer') ?? '';
    return pn === '' || selectedLayer(info, layerNum, pn);
  });
}

/**
 * Whether cluster `sg` is drawn in layer `layerNum`. Its own `layer` decides
 * when it has one (C reads it with `agattr_text(sg, AGRAPH, "layer", 0)`: the
 * cluster's value, or the default it was created under). With none, the
 * cluster is in the layer when any of its nodes is, and `node_in_layer` is
 * handed `sg`, so only the edges of the cluster itself count.
 * @see lib/common/emit.c:1593 clust_in_layer
 */
export function clustInLayer(info: LayerInfo, layerNum: number, sg: Graph): boolean {
  if (info.numLayers <= 1) return true;
  const pg = graphAttrInherited(sg, 'layer') ?? '';
  if (selectedLayer(info, layerNum, pg)) return true;
  if (pg !== '') return false;
  for (const n of sg.nodes.values()) {
    if (nodeInLayer(info, layerNum, n, sg)) return true;
  }
  return false;
}

/**
 * Walk each layer index and keep those `selectedLayer` matches against `p`.
 * Returns `[n, l1..ln, numLayers + 1]`, or null (after a warning) when nothing
 * matches. The warning's "specifed" is native's spelling.
 * @see lib/common/emit.c:parse_layerselect
 */
export function parseLayerselect(info: LayerInfo, p: string): number[] | null {
  const picked: number[] = [];
  for (let i = 1; i <= info.numLayers; i++) {
    if (selectedLayer(info, i, p)) picked.push(i);
  }
  if (picked.length === 0) {
    agwarningf(
      `The layerselect attribute "${p}" does not match any layer specifed by the layers attribute - ignored.`,
    );
    return null;
  }
  return [picked.length, ...picked, info.numLayers + 1];
}
