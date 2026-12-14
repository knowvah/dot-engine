// SPDX-License-Identifier: EPL-2.0
//
// Issue #249: object ids are \-substituted once, in the obj (initMapData's
// `obj->id = strdup_and_subst_obj(id, gobj)`), and every svg and map writer
// prints obj->id. Expected lines are the carried 16.1.2 oracle's.

import { describe, expect, it } from 'vitest';
import { renderFormat } from '../../test/helpers/render-format.js';
import { parse } from '../index.js';

/** The `<g id=…>` and `<a …>` lines of an svg render. */
function idLines(src: string): string[] {
  return renderFormat(parse(src), 'svg').split('\n')
    .filter((l) => l.startsWith('<g id=') || l.includes('<a '));
}

/** The area ids of a cmapx render. */
function areaIds(src: string): string[] {
  const marker = ' id="';
  return renderFormat(parse(src), 'cmapx').split(marker).slice(1)
    .map((rest) => rest.slice(0, rest.indexOf('"')));
}

const IDSUBST = 'digraph G { id="x\\G"; URL="u"; a [URL="n" id="i\\N"]; b [URL="m"]; a -> b [URL="e"]; }';

describe('id substitution (#249)', () => {
  it('root, node and edge ids and their anchors', () => {
    expect(idLines(IDSUBST)).toEqual([
      '<g id="xG" class="graph" transform="scale(1 1) rotate(0) translate(4 112)">',
      '<g id="a_xG"><a xlink:href="u">',
      '<g id="ia" class="node">',
      '<g id="a_ia"><a xlink:href="n" xlink:title="a">',
      '<g id="xG_node2" class="node">',
      '<g id="a_xG_node2"><a xlink:href="m" xlink:title="b">',
      '<g id="xG_edge1" class="edge">',
      '<g id="a_xG_edge1"><a xlink:href="e">',
    ]);
  });

  it('\\L expands to the label text', () => {
    expect(idLines('digraph G { a [id="i\\L" label="lab" URL="n"]; b [id="\\L"]; }')).toEqual([
      '<g id="graph0" class="graph" transform="scale(1 1) rotate(0) translate(4 40)">',
      '<g id="ilab" class="node">',
      '<g id="a_ilab"><a xlink:href="n" xlink:title="lab">',
      '<g id="b" class="node">',
    ]);
  });

  it('cmapx area ids', () => {
    expect(areaIds(IDSUBST)).toEqual(['G', 'ia', 'xG_node2', 'xG_edge1', 'xG']);
  });

  it('a cluster that inherits the root id expands \\G to its own name', () => {
    expect(idLines('digraph G { id="G\\G"; subgraph cluster_k { a; URL="k" } b [URL="b"] }')).toEqual([
      '<g id="GG" class="graph" transform="scale(1 1) rotate(0) translate(4 72)">',
      '<g id="Gcluster_k" class="cluster">',
      '<g id="a_Gcluster_k"><a xlink:href="k">',
      '<g id="GG_node1" class="node">',
      '<g id="GG_node2" class="node">',
      '<g id="a_GG_node2"><a xlink:href="b" xlink:title="b">',
    ]);
  });

  it('an edge id expands \\T \\E \\H', () => {
    expect(idLines('digraph G { a -> b [URL="e" id="\\T\\E\\H"]; }').slice(-2)).toEqual([
      '<g id="aa&#45;&gt;bb" class="edge">',
      '<g id="a_aa&#45;&gt;bb"><a xlink:href="e">',
    ]);
  });

  it('a double backslash survives as one; the gid prefix is substituted twice', () => {
    const src = 'digraph G { id="x\\\\G"; URL="u"; b [URL="m"]; subgraph cluster_k { c; id="k\\\\G" } }';
    expect(idLines(src).filter((l) => !l.includes('class="graph"'))).toEqual([
      '<g id="a_x\\G"><a xlink:href="u">',
      '<g id="k\\G" class="cluster">',
      '<g id="a_k\\G"><a xlink:href="u">',
      '<g id="xG_node1" class="node">',
      '<g id="a_xG_node1"><a xlink:href="m" xlink:title="b">',
      '<g id="xG_node2" class="node">',
    ]);
  });

  it('the layer prefix is part of the substituted text', () => {
    const src = 'digraph G { layers="l1:l2"; a [id="i\\\\N" URL="n" layer="all"]; }';
    expect(idLines(src)).toEqual([
      '<g id="l1" class="layer">',
      '<g id="graph0" class="graph" transform="scale(1 1) rotate(0) translate(4 40)">',
      '<g id="i\\N" class="node">',
      '<g id="a_i\\N"><a xlink:href="n" xlink:title="a">',
      '<g id="l2" class="layer">',
      '<g id="l2_graph0" class="graph" transform="scale(1 1) rotate(0) translate(4 40)">',
      '<g id="l2_i\\N_l2" class="node">',
      '<g id="a_l2_i\\N"><a xlink:href="n" xlink:title="a">',
    ]);
  });

  it('the root area takes the page prefix (map_end_page, before the restore)', () => {
    const src = 'digraph G { layers="a:b"; layerselect="b"; URL="u"; id="r\\\\G"; x [URL="n"] }';
    expect(areaIds(src)).toEqual(['G', 'b_rG_node1', 'b_r\\G']);
  });

  it('gradient ids take the substituted obj id as their prefix', () => {
    const src = 'digraph G { a [id="i\\N" style=filled fillcolor="red:blue"]; '
      + 'subgraph cluster_k { id="k\\G"; style=filled; fillcolor="red:blue"; b } }';
    const ids = renderFormat(parse(src), 'svg').split(' id="').slice(1)
      .map((rest) => rest.slice(0, rest.indexOf('"')));
    expect(ids).toEqual(['graph0', 'kcluster_k', 'kcluster_k_l_0', 'ia', 'ia_l_1', 'node2']);
  });

  it('an id with no escape is printed as written', () => {
    expect(idLines('digraph G { a [id="plain" URL="n"] }').slice(1)).toEqual([
      '<g id="plain" class="node">',
      '<g id="a_plain"><a xlink:href="n" xlink:title="a">',
    ]);
  });
});
