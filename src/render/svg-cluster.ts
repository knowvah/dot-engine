// SPDX-License-Identifier: EPL-2.0

/**
 * SVG cluster group helpers.
 * @see plugin/core/gvrender_core_svg.c:svg_begin_cluster / svg_end_cluster
 */

import { agNameOf } from '../model/cgraph-ops.js';
import type { Graph } from '../model/graph.js';
import { objIdOr, type RenderJob } from '../gvc/job.js';
import { escapeXmlTitle } from './svg-helpers.js';
import { svgClusterId, svgClusterClass } from './svg-id.js';

export function svgBeginCluster(sg: Graph, job: RenderJob): void {
  // Id = obj->id: getObjId's text \-substituted by initMapData (issue #249);
  // no per-object suffix for graph/cluster ids. DOT `class` is appended.
  // @see lib/common/emit.c:getObjId; plugin/core/gvrender_core_svg.c:svg_print_id_class
  job.write('<g id="' + escapeXmlTitle(objIdOr(job, () => svgClusterId(sg, job)))
    + '" ' + svgClusterClass(sg) + '>\n');
  job.write('<title>' + escapeXmlTitle(agNameOf(sg)) + '</title>\n');
}

export function svgEndCluster(job: RenderJob): void {
  job.write('</g>\n');
}
