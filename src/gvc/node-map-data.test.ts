// SPDX-License-Identifier: EPL-2.0
//
// Issue #319 (group anchors): a node's map data in job.obj, as
// emit_begin_node → initObjMapData resolves it, and the html cells that
// inherit it (#253, #291). Expected lines are the carried 16.1.2 oracle's.

import { describe, expect, it } from 'vitest';
import { renderFormat } from '../../test/helpers/render-format.js';
import { parse } from '../index.js';
import { Graph } from '../model/graph.js';
import { Node } from '../model/node.js';
import { stubRenderer, stubTextlabel } from '../../test/helpers/render-stubs.js';
import { EMIT_CLUSTERS_LAST, RenderJob, createObjState } from './job.js';
import { emitInNodeAnchor, resolveNodeMapData } from './node-map-data.js';

const measurer = { measure: () => ({ w: 0, h: 0 }) };

/** A node `n` with `attrs`, the label text `label`, and node defaults `dflt`. */
function node(attrs: Record<string, string>, label = 'L', dflt: Record<string, string> = {}): Node {
  const g = new Graph('G', 'directed');
  for (const [k, v] of Object.entries(dflt)) g.nodeDefaults.set(k, v);
  const n = new Node(0, 'n', g);
  for (const [k, v] of Object.entries(attrs)) n.attrs.set(k, v);
  n.info.label = stubTextlabel(label);
  return n;
}

function resolved(n: Node, id = 'node1'): ReturnType<typeof createObjState> {
  const obj = createObjState();
  resolveNodeMapData(n, id, obj);
  return obj;
}

describe('resolveNodeMapData (initObjMapData for a node)', () => {
  it('takes href before URL and substitutes it', () => {
    const obj = resolved(node({ href: 'h\\N', URL: 'u' }));
    expect(obj.url).toBe('hn');
  });

  it('falls back to URL when href is empty', () => {
    expect(resolved(node({ href: '', URL: 'u\\N' })).url).toBe('un');
  });

  it('leaves url null when neither is set', () => {
    expect(resolved(node({})).url).toBeNull();
  });

  it('reads a node default (agget)', () => {
    const obj = resolved(node({}, 'L', { URL: 'd', target: 't' }));
    expect([obj.url, obj.target]).toEqual(['d', 't']);
  });

  it('reads a node-default tooltip as explicit', () => {
    // interpretCRNL drops the backslash before substitution: native cmapx
    // gives title="dt N" for node [tooltip="dt \N"].
    const obj = resolved(node({}, 'L', { tooltip: 'dt \\N' }));
    expect([obj.tooltip, obj.explicitTooltip]).toEqual(['dt N', true]);
  });

  it('marks an explicit tooltip and preprocesses it before substituting', () => {
    const obj = resolved(node({ tooltip: 'a&amp;b \\G' }));
    expect([obj.tooltip, obj.explicitTooltip]).toEqual(['a&b G', true]);
  });

  it('defaults the tooltip to the label text, not explicit', () => {
    const obj = resolved(node({ tooltip: '' }, 'lab'));
    expect([obj.tooltip, obj.explicitTooltip, obj.label]).toEqual(['lab', false, 'lab']);
  });

  it('substitutes the target and the id', () => {
    const obj = resolved(node({ target: '_\\N' }), 'i\\N');
    expect([obj.target, obj.id]).toEqual(['_n', 'in']);
  });

  it('leaves the target null when it is empty', () => {
    expect(resolved(node({ target: '' })).target).toBeNull();
  });

  it('leaves url null when href and URL are both empty', () => {
    expect(resolved(node({ href: '', URL: '' })).url).toBeNull();
  });

  it('leaves label and tooltip null for a node without a label', () => {
    const n = node({});
    n.info.label = undefined;
    const obj = resolved(n);
    expect([obj.label, obj.tooltip, obj.explicitTooltip]).toEqual([null, null, false]);
  });
});

describe('emitInNodeAnchor (poly_gencode / record_gencode doMap)', () => {
  function trace(flags: number, url: string | null, explicit: boolean, withEnd = true): string[] {
    const log: string[] = [];
    const renderer = stubRenderer({
      beginAnchor: (u: string, t: string, _tg: string, id: string) => { log.push(`begin ${u} ${t} ${id}`); },
      ...(withEnd ? { endAnchor: () => { log.push('end'); } } : {}),
    });
    const job = new RenderJob('svg', measurer);
    job.flags = flags;
    const obj = createObjState();
    Object.assign(obj, { url, tooltip: 'tt', explicitTooltip: explicit, id: 'node1' });
    job.pushObj(obj);
    emitInNodeAnchor(renderer, job, () => log.push('body'));
    return log;
  }

  it('opens before the body on a drawing device', () => {
    expect(trace(0, 'u', false)).toEqual(['begin u tt node1', 'body', 'end']);
  });

  it('opens after the body on the map device', () => {
    expect(trace(EMIT_CLUSTERS_LAST, 'u', false)).toEqual(['body', 'begin u tt node1', 'end']);
  });

  it('opens for an explicit tooltip alone', () => {
    expect(trace(0, null, true)).toEqual(['begin  tt node1', 'body', 'end']);
  });

  it('opens late for an explicit tooltip alone on the map device', () => {
    expect(trace(EMIT_CLUSTERS_LAST, null, true)).toEqual(['body', 'begin  tt node1', 'end']);
  });

  it('skips the close when the renderer has no endAnchor (NULL engine slot)', () => {
    expect(trace(0, 'u', false, false)).toEqual(['begin u tt node1', 'body']);
  });

  it('opens nothing without url or explicit tooltip', () => {
    expect(trace(0, null, false)).toEqual(['body']);
    expect(trace(EMIT_CLUSTERS_LAST, null, false)).toEqual(['body']);
  });
});

describe('html cells inherit the owner obj (#253, #291)', () => {
  it('a node cell takes the node url and target', () => {
    const src = 'digraph G { a [URL="http://a", target="_n", label=<<table><tr>'
      + '<td title="t">B</td><td href="http://c">C</td></tr></table>>] }';
    const out = renderFormat(parse(src), 'cmapx');
    expect(out).toContain('<area shape="rect" id="node1_0" href="http://a" target="_n" '
      + 'title="t" alt="" coords="35,25,56,55"/>\n'
      + '<area shape="rect" id="node1_1" href="http://c" target="_n" '
      + 'title="&lt;TABLE&gt;" alt="" coords="58,25,79,55"/>\n');
  });

  it('a cluster cell takes the cluster tooltip (resolved before the seed)', () => {
    const src = 'digraph G { subgraph cluster_c { tooltip="ct"; '
      + 'label=<<table><tr><td href="http://c1">C</td></tr></table>>; a } }';
    expect(renderFormat(parse(src), 'cmapx')).toBe('<map id="G" name="G">\n'
      + '<area shape="rect" id="clust1_0" href="http://c1" title="ct" alt="" coords="52,25,73,56"/>\n'
      + '<area shape="rect" id="clust1" title="ct" alt="" coords="16,16,109,134"/>\n'
      + '</map>\n');
  });

  it('an html record field takes the node tooltip, and the node area follows', () => {
    const src = 'digraph { n [shape=record, URL="http://n", tooltip="tt", label=<<TABLE '
      + 'HREF="http://t"><TR><TD HREF="http://d">x</TD></TR></TABLE>|y>] }';
    expect(renderFormat(parse(src), 'cmapx')).toBe('<map id="%1" name="%1">\n'
      + '<area shape="rect" id="node1_0" href="http://d" title="tt" alt="" coords="20,15,37,46"/>\n'
      + '<area shape="rect" id="node1_1" href="http://t" title="tt" alt="" coords="16,11,41,50"/>\n'
      + '<area shape="rect" id="node1" href="http://n" title="tt" alt="" coords="5,5,83,56"/>\n'
      + '</map>\n');
  });

  it('svg writes the node anchor around the cell anchors', () => {
    const src = 'digraph { n [shape=record, URL="http://n", tooltip="tt", label=<<TABLE '
      + 'HREF="http://t"><TR><TD HREF="http://d">x</TD></TR></TABLE>|y>] }';
    const lines = renderFormat(parse(src), 'svg').split('\n').filter((l) => l.includes('<a '));
    expect(lines).toEqual([
      '<g id="a_node1"><a xlink:href="http://n" xlink:title="tt">',
      '<g id="a_node1_0"><a xlink:href="http://t" xlink:title="tt">',
      '<g id="a_node1_1"><a xlink:href="http://d" xlink:title="tt">',
    ]);
  });
});
