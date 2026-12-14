// SPDX-License-Identifier: EPL-2.0
// The html-label anchor env takes job->obj->id (initObjMapData's \-substituted
// id) as its cell-id base, and an edge's html cells inherit the edge's url
// because emit_begin_edge resolves it before any label.
// Expected lines: carried 16.1.2 oracle, -Tcmapx.
// @see lib/common/htmltable.c:emit_html_label (747) ; lib/common/emit.c:emit_begin_edge
import { describe, expect, it } from 'vitest';
import { parse } from '../parser/index.js';
import { renderFormat } from '../../test/helpers/render-format.js';

const cmapx = (src: string): string => renderFormat(parse(src), 'cmapx');
const CELL = '<TABLE><TR><TD HREF="x">c</TD></TR></TABLE>';

describe('html cell anchor ids use the substituted obj->id', () => {
  it('node id with \\N', () => {
    const out = cmapx(`digraph G { a [id="i\\N" shape=plain label=<${CELL}>] }`);
    expect(out.split('\n')[1]).toBe(
      '<area shape="rect" id="ia_0" href="x" title="&lt;TABLE&gt;" alt="" coords="9,9,26,40"/>');
  });

  it('edge id with \\E', () => {
    const out = cmapx(`digraph G { a -> b [id="e\\E" label=<${CELL}>] }`);
    expect(out.split('\n')[1]).toBe(
      '<area shape="rect" id="ea-&gt;b_0" href="x" title="&lt;TABLE&gt;" alt="" coords="45,81,62,112"/>');
  });

  it('cluster id with \\G', () => {
    const out = cmapx(`digraph G { subgraph cluster_x { id="c\\G"; URL="cu"; label=<${CELL}>; a } }`);
    expect(out.split('\n').slice(1, 3)).toEqual([
      '<area shape="rect" id="ccluster_x_0" href="x" title="&lt;TABLE&gt;" alt="" coords="55,25,71,56"/>',
      '<area shape="rect" id="ccluster_x" href="cu" title="&lt;TABLE&gt;" alt="" coords="16,16,109,134"/>',
    ]);
  });

  it('root graph id with \\G', () => {
    const out = cmapx(`digraph G { id="g\\G"; label=<${CELL}>; a }`);
    expect(out.split('\n')[1]).toBe(
      '<area shape="rect" id="gG_0" href="x" title="&lt;TABLE&gt;" alt="" coords="33,63,49,93"/>');
  });
});

describe('edge html cells inherit the edge url', () => {
  it('a TITLE-only cell takes the edge URL', () => {
    const out = cmapx('digraph G { a -> b [URL="eu" label=<<TABLE><TR><TD TITLE="t">c</TD></TR></TABLE>>] }');
    expect(out).toBe([
      '<map id="G" name="G">',
      '<area shape="poly" id="edge1" href="eu" title="&lt;TABLE&gt;" alt="" coords="43,52,44,125,39,124,39,55"/>',
      '<area shape="rect" id="edge1_0" href="eu" title="t" alt="" coords="45,81,62,112"/>',
      '<area shape="rect" id="edge1-label" href="eu" title="&lt;TABLE&gt;" alt="" coords="41,77,66,116"/>',
      '</map>',
      '',
    ].join('\n'));
  });
});
