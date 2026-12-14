// SPDX-License-Identifier: EPL-2.0
//
// Issue #247: map areas follow rotate=90 / landscape. gvrender_ptf_A swaps
// the axes when job->rotation is set, with setup_page's rotated translation;
// rectangles print their transformed corners as they come (`155,-0,-0,83`).
// Expected text is the carried 16.1.2 oracle's output.

import { describe, expect, it } from 'vitest';
import { renderFormat } from '../../test/helpers/render-format.js';
import { parse } from '../index.js';
import type { EngineName } from '../index.js';
import { mapTransform, type MapCtx } from '../gvc/anchor.js';

const ROTATE = 'digraph{rotate=90; URL="g"; a [URL="a"]; a->b [URL="e"]}';
const NODE_POLY = 'coords="29,5,22,7,15,12,10,20,7,30,5,41,7,52,10,62,15,70,22,76,29,77,37,76,43,70,'
  + '49,62,52,52,53,41,52,30,49,20,43,12,37,7"';
const ROOT = '<area shape="rect" id="graph0" href="g" alt="" coords="155,-0,-0,83"/>\n';
const CMAPX = '<map id="%1" name="%1">\n'
  + `<area shape="poly" id="node1" href="a" title="a" alt="" ${NODE_POLY}/>\n`
  + '<area shape="poly" id="edge1" href="e" alt="" coords="51,40,86,39,86,44,56,42"/>\n'
  + ROOT + '</map>\n';
const IMAP_POLY = 'poly a 29,5 22,7 15,12 10,20 7,30 5,41 7,52 10,62 15,70 22,76 29,77 37,76 43,70 '
  + '49,62 52,52 53,41 52,30 49,20 43,12 37,7\n';

describe('map areas under rotation (#247)', () => {
  it('cmapx: node polygon, edge polygon and root rect', () => {
    expect(renderFormat(parse(ROTATE), 'cmapx')).toBe(CMAPX);
  });

  it('landscape=true is the same rotation', () => {
    expect(renderFormat(parse(ROTATE.replace('rotate=90', 'landscape=true')), 'cmapx')).toBe(CMAPX);
  });

  it('cmapx-np: the node falls back to its rotated bbox rect', () => {
    expect(renderFormat(parse(ROTATE), 'cmapx-np')).toBe('<map id="%1" name="%1">\n'
      + '<area shape="rect" id="node1" href="a" title="a" alt="" coords="53,5,5,77"/>\n'
      + ROOT + '</map>\n');
  });

  it('imap', () => {
    expect(renderFormat(parse(ROTATE), 'imap')).toBe('base referer\ndefault g\n'
      + IMAP_POLY + 'poly e 51,40 86,39 86,44 56,42\n');
  });

  it('imap-np', () => {
    expect(renderFormat(parse(ROTATE), 'imap-np')).toBe('base referer\ndefault g\nrect a 53,5 5,77\n');
  });

  const MORE = 'digraph{rotate=90; margin="0.5,0.2"; size="1,1"; URL="g"; a [URL="a" shape=box]; '
    + 'b [URL="b" tooltip="tb"]; a->b [URL="e" label="L" labelURL="lu" headURL="hu" headlabel="H"]; '
    + 'subgraph cluster_c { URL="c"; c [shape=record label="x|y" URL="r"] } }';
  for (const engine of ['dot', 'neato'] as EngineName[]) {
    it(`margin, size, labels, record and cluster under ${engine}`, () => {
      const areas = renderFormat(parse(MORE), 'cmapx', engine).split('\n')
        .filter((l) => l.startsWith('<area')).map((l) => l.slice(l.indexOf(' id=')));
      if (engine === 'dot') {
        expect(areas).toEqual([
          ' id="node1" href="a" title="a" alt="" coords="52,105,28,141"/>',
          ' id="node2" href="b" title="tb" alt="" coords="100,105,96,106,93,108,90,112,89,117,88,123,'
            + '89,129,90,134,93,138,96,140,100,141,104,140,107,138,110,134,112,129,112,123,112,117,'
            + '110,112,107,108,104,106"/>',
          ' id="edge1" href="e" title="L" alt="" coords="51,122,80,122,80,124,53,124"/>',
          ' id="edge1-label" href="lu" title="L" alt="" coords="76,117,64,123"/>',
          ' id="edge1-headlabel" href="hu" title="H" alt="" coords="88,123,77,130"/>',
          ' id="node3" href="r" title="x|y" alt="" coords="52,56,27,93"/>',
          ' id="clust1" href="c" alt="" coords="52,56,27,93"/>',
          ' id="graph0" href="g" alt="" coords="115,48,19,144"/>',
        ]);
      } else {
        expect(areas).toEqual([
          ' id="node1" href="a" title="a" alt="" coords="76,112,56,142"/>',
          ' id="node2" href="b" title="tb" alt="" coords="72,73,69,73,66,76,64,79,62,83,62,88,62,92,'
            + '64,96,66,100,69,102,72,103,75,102,77,100,80,96,81,92,82,88,81,83,80,79,77,76,75,73"/>',
          ' id="edge1" href="e" title="L" alt="" coords="67,112,68,107,69,110,69,112"/>',
          ' id="edge1-label" href="lu" title="L" alt="" coords="68,105,59,110"/>',
          ' id="edge1-headlabel" href="hu" title="H" alt="" coords="79,102,69,108"/>',
          ' id="node3" href="r" title="x|y" alt="" coords="42,50,21,80"/>',
          ' id="clust1" href="c" alt="" coords="42,50,21,80"/>',
          ' id="graph0" href="g" alt="" coords="84,48,19,144"/>',
        ]);
      }
    });
  }

  it('without rotation the unrotated branch is kept', () => {
    expect(renderFormat(parse(ROTATE.replace('rotate=90; ', '')), 'cmapx')).toBe('<map id="%1" name="%1">\n'
      + '<area shape="poly" id="node1" href="a" title="a" alt="" coords="77,29,76,22,70,15,62,10,52,7,'
      + '41,5,30,7,20,10,12,15,7,22,5,29,7,37,12,43,20,49,30,52,41,53,52,52,62,49,70,43,76,37"/>\n'
      + '<area shape="poly" id="edge1" href="e" alt="" coords="42,51,44,86,39,86,40,56"/>\n'
      + '<area shape="rect" id="graph0" href="g" alt="" coords="0,-0,83,155"/>\n'
      + '</map>\n');
  });
});

describe('mapTransform branches (gvrender_ptf_A)', () => {
  const ctx = (rotation: number): MapCtx => ({
    pageBox: { ll: { x: 0, y: 0 }, ur: { x: 1, y: 1 } },
    translation: { x: 1, y: 2 }, scale: { x: 2, y: -3 }, mapPolygon: true, rotation,
  });
  it('no rotation: (p + t) * s', () => {
    expect(mapTransform({ x: 10, y: 20 }, ctx(0))).toEqual({ x: 22, y: -66 });
  });
  it('rotation: x = -(p.y + t.y) * s.x, y = (p.x + t.x) * s.y', () => {
    expect(mapTransform({ x: 10, y: 20 }, ctx(90))).toEqual({ x: -44, y: -33 });
  });
});
