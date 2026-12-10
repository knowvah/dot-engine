// SPDX-License-Identifier: EPL-2.0
//
// A node's map data in job.obj, and the node anchor that reads it. C resolves
// url, tooltip, target, id and explicit_tooltip once, in emit_begin_node →
// initObjMapData, before the shape's codefn; poly_gencode and record_gencode
// open their anchor from job->obj, and emit_html_label's allocObj copies the
// url, tooltip, target and explicit_tooltip into the label's own obj, so an
// html cell inherits the node's (issue #253).
//
// initMapData gates each field on the renderer's GVRENDER_DOES_LABELS, _MAPS,
// _TOOLTIPS and _TARGETS bits. The port resolves them unconditionally (#319
// AD-3): the only renderers that read these fields are svg and the map
// family, and both carry all four bits in C (gvrender_core_svg.c
// render_features_svg, gvrender_core_map.c render_features_map). The html
// anchor counter does not depend on the bits either (htmltable.c:initAnchor).

import type { Node } from '../model/node.js';
import type { TextlabelT } from '../common/types.js';
import { nodeAttr } from '../common/attr-get.js';
import { substObjAnchor, preprocessTooltip } from '../common/subst.js';
import type { RendererPlugin } from './context.js';
import { clustersLast, type ObjState, type RenderJob } from './job.js';
import { openAnchorWith } from './anchor.js';

/** agget(n, key) with node defaults, or undefined when unset or empty: the
 * `s && s[0]` test initObjMapData applies to href, URL and target.
 * @see lib/common/emit.c:initObjMapData */
function nonEmpty(n: Node, key: string): string | undefined {
  const v = nodeAttr(n, n.root, key);
  return v !== undefined && v !== '' ? v : undefined;
}

/** The text of an object's label (`ND_label`, `GD_label`, held as `unknown`
 * on the model), or null when it has none: the one typed seam for it here. */
export function labelTextOf(lp: unknown): string | null {
  return (lp as TextlabelT | undefined)?.text ?? null;
}

/**
 * initObjMapData for a node: `href`, else `URL`; the tooltip through
 * preprocessTooltip, then substituted, else the label's text (not explicit);
 * the target; and the object id, each `\`-substituted for the node as
 * initMapData does. `id` is getObjId's text (layer prefix, `id` attribute or
 * the default `node<seq>`).
 * @see lib/common/emit.c:initObjMapData
 * @see lib/common/emit.c:initMapData
 * @see lib/common/emit.c:emit_begin_node (1633)
 */
export function resolveNodeMapData(n: Node, id: string, obj: ObjState): void {
  const text = labelTextOf(n.info.label);
  if (text !== null) obj.label = text;
  obj.id = substObjAnchor(id, n);
  const url = nonEmpty(n, 'href') ?? nonEmpty(n, 'URL');
  if (url !== undefined) obj.url = substObjAnchor(url, n);
  const raw = nodeAttr(n, n.root, 'tooltip');
  const tooltip = raw === undefined ? '' : preprocessTooltip(raw, n);
  if (tooltip !== '') {
    obj.tooltip = substObjAnchor(tooltip, n);
    obj.explicitTooltip = true;
  } else if (obj.label !== null) {
    obj.tooltip = obj.label;
  }
  const target = nonEmpty(n, 'target');
  if (target !== undefined) obj.target = substObjAnchor(target, n);
}

/**
 * The `doMap` anchor of poly_gencode and record_gencode around a node's
 * drawing: drawing devices open it before the shape; the map device
 * (EMIT_CLUSTERS_LAST) opens it after the label, so the node's area follows
 * its label's cell areas. Opened when `obj->url || obj->explicit_tooltip`.
 * @see lib/common/shapes.c:poly_gencode (2932-2939, 3087-3093)
 * @see lib/common/shapes.c:record_gencode (3868, 3878-3881, 3926-3932)
 */
export function emitInNodeAnchor(renderer: RendererPlugin, job: RenderJob, body: () => void): void {
  // C reads obj once, at the codefn's entry, and opens the anchor from it.
  const obj = job.obj;
  const map = obj !== null && (obj.url !== null || obj.explicitTooltip) ? obj : null;
  const late = clustersLast(job);
  if (map !== null && !late) openAnchorWith(renderer, job, map.url, map.tooltip, map.target, map.id ?? '');
  body();
  if (map !== null) {
    if (late) openAnchorWith(renderer, job, map.url, map.tooltip, map.target, map.id ?? '');
    renderer.endAnchor?.(job);
  }
}
