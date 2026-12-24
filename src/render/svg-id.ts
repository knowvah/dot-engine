// SPDX-License-Identifier: EPL-2.0
//
// SVG object id + class resolution, faithful to C's getObjId
// (lib/common/emit.c:209) and svg_print_id_class
// (plugin/core/gvrender_core_svg.c). Every id starts with `<layer>_` on a
// layer after the first (layerPagePrefix, in job.objId). Then a non-empty DOT
// `id` attribute wins; otherwise the generated `<pfx><seq>` id is used, with a
// `<gid>_` prefix on non-root objects when the root graph carries an `id`
// attribute
// (job.drawingId, from drawingIdOf). That prefix belongs to the graph, not to
// the svg plugin: every renderer that prints an object id (svg, the imagemaps)
// gets the same one. The DOT `class` attribute, when present, is appended to
// the SVG class string. Attribute reads use C's `agget` semantics (defaults
// inherited) via nodeAttr / clusterAttr.

import type { Node } from '../model/node.js';
import type { Edge } from '../model/edge.js';
import type { Graph } from '../model/graph.js';
import type { RenderJob } from '../gvc/job.js';
import { escapeXmlTitle } from './xml-escape.js';
import { nodeAttr } from '../common/poly-init.js';
import { clusterAttr } from '../gvc/device-cluster.js';
import { substObjAnchor } from '../common/subst.js';

/**
 * C's `GD_drawing(root)->id`: the root graph's `id` attribute with its `\`
 * escapes substituted (`\G` and the like), or '' when it is unset or empty.
 * graph_init sets it once for every renderer; getObjId prefixes each non-root
 * object id with it.
 * @see lib/common/input.c:graph_init (786-788)
 * @see lib/common/emit.c:getObjId
 */
export function drawingIdOf(g: Graph): string {
  const id = g.attrs.get('id');
  return id !== undefined && id.length > 0 ? substObjAnchor(id, g) : '';
}

/**
 * `class="<kind>"`, with the DOT `class` attribute appended (` <class>`,
 * xml-escaped) when present — mirroring svg_print_id_class.
 * @see plugin/core/gvrender_core_svg.c:svg_print_id_class
 */
export function svgClass(kind: string, classAttr: string | undefined): string {
  return classAttr !== undefined && classAttr.length > 0
    ? 'class="' + kind + ' ' + escapeXmlTitle(classAttr) + '"'
    : 'class="' + kind + '"';
}

// getObjId reads the object's OWN `id` (agget returns "" for a subgraph/node
// that has no id set unless the `id` attribute was declared before the object
// was created — a cgraph declaration-order quirk we do not model). Using the
// own id avoids over-inheriting the root graph's id, which the gid prefix
// already supplies separately. @see lib/common/emit.c:getObjId

/** SVG id for a node: own DOT `id` attr, else `node<seq>` (with gid prefix). */
export function svgNodeId(n: Node, job: RenderJob): string {
  return job.objId(n.attrs.get('id'), 'node' + (n.id + 1));
}

/** SVG id for an edge: own DOT `id` attr, else `edge<graphSeq>` (gid prefix). */
export function svgEdgeId(e: Edge, job: RenderJob): string {
  return job.objId(e.attrs.get('id'), 'edge' + e.graphSeq);
}

/** SVG id for a cluster: own DOT `id` attr, else `clust<AGSEQ seq>` (gid prefix).
 * @see lib/common/emit.c:getObjId */
export function svgClusterId(sg: Graph, job: RenderJob): string {
  return job.objId(sg.attrs.get('id'), 'clust' + sg.seq);
}

/**
 * Object id of the graph being emitted, as getObjId builds it for an AGRAPH:
 * the DOT `id` attr wins; else `graph<AGSEQ>`. The graph being emitted is
 * job->gvc->g, i.e. `root == obj`, so neither the `<gid>_` prefix nor the
 * "clust" prefix applies. The root's AGSEQ is 0; a subgraph rendered after
 * its own layout carries its creation sequence among subgraphs. It names the
 * top group, the gradients, the graph anchor and map area (obj->id) and the
 * base of the graph label's HTML anchor ids.
 * @see lib/common/emit.c:getObjId
 */
export function svgGraphId(g: Graph, job: RenderJob): string {
  return job.objId(g.attrs.get('id'), 'graph' + g.seq, true);
}

/** `class="node[ <class>]"`, reading the inherited DOT `class` attribute. */
export function svgNodeClass(n: Node): string {
  return svgClass('node', nodeAttr(n, n.root, 'class'));
}

/** `class="edge[ <class>]"`. */
export function svgEdgeClass(e: Edge): string {
  return svgClass('edge', e.attrs.get('class'));
}

/** `class="cluster[ <class>]"`, reading the inherited cluster `class` attr. */
export function svgClusterClass(sg: Graph): string {
  return svgClass('cluster', clusterAttr(sg, 'class'));
}

/** `class="graph[ <class>]"`. */
export function svgGraphClass(g: Graph): string {
  return svgClass('graph', g.attrs.get('class'));
}

/**
 * The id that a label aligned with its edge refers to; every bezier of the edge
 * gets it, an arrowhead's too. The space at the end is C's.
 * @see plugin/core/gvrender_core_svg.c:svg_bezier
 */
export function alignedPathId(job: RenderJob): string {
  return job.obj?.labelEdgeAligned ? ` id="${escapeXmlTitle(job.obj.id ?? '')}_p" ` : '';
}
