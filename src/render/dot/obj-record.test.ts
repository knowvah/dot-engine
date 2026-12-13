// SPDX-License-Identifier: EPL-2.0
/**
 * What agwrite prints for a node and an edge: the values that differ from the
 * scope's defaults, an edge's key and ports, and which nodes get a statement
 * (#320). Expected texts are native's: each probe's whole output, and a line
 * read from it for each branch.
 * @see lib/cgraph/write.c:write_nondefault_attrs, write_edge_name, write_port, write_node_test
 */
import { describe, expect, it } from 'vitest';
import { nativeProbe, nativeProbeErr, portProbe, TEXT_FORMATS } from '../../../test/helpers/audit-320.js';
import { renderFormat } from '../../../test/helpers/render-format.js';
import { addEdge } from '../../api/edge-ops.js';
import { HTML_STRING_MARK } from '../../common/html-string.js';
import type { Edge } from '../../model/edge.js';
import { parse } from '../../parser/index.js';
import {
  edgeDefaultsAt, edgeEntries, edgeKey, nodeDefaultsAt, nodeRecord, nondefaultEntries, notDefaultAttrs,
} from './obj-record.js';

const OBJECT_PROBES = [
  'dot-x05-portdef', 'dot-x06-key', 'dot-x07-defnode', 'dot-x08-nodefault', 'dot-x24-edgeattrs',
  'dot-y01-edgelate', 'dot-y03-edgekeysub', 'dot-y04-noattrnode', 'dot-y13-labelroot',
  'dot-y16-portundir', 'dot-w05-edgenames', 'dot-w06-emptyports', 'dot-w07-htmllinelen',
  'dot-w08-anonjson', 'dot-w09-anoncluster', 'dot-y17-nodefdict', 'dot-z03-scopes',
  'dot-x02-nodeemptysub', 'dot-x03-nodeonlysub', 'dot-x12-bbinput', 'dot-x14-strict',
  'dot-x15-nodelabel', 'dot-x16-unbound', 'dot-x20-dupattr', 'dot-x21-labelempty',
  'dot-x23-htmlval', 'dot-x26-portshtml', 'dot-x28-emptysubs', 'dot-x29-xlabel', 'dot-x30-record',
  'dot-c315', 'fdp-c315', 'neato-c315', 'osage-c315', 'patchwork-c315', 'neato-y11-anonclust',
  'dot-v01-endlabels', 'dot-y08-labelpin', 'osage-y08-labelpin', 'patchwork-y08-labelpin',
];

/**
 * The port's own messages where they are not native's: it names an html port
 * with its marker byte, an empty one too, which native takes as no port (#322).
 */
const HTML_PORT_MESSAGES: ReadonlyMap<string, string> = new Map([
  ['dot-w06-emptyports', `Warning: node a, port ${HTML_STRING_MARK} unrecognized\n`],
  ['dot-x26-portshtml', nativeProbeErr('dot-x26-portshtml').replace('node b, port p', `node b, port ${HTML_STRING_MARK}p`)],
]);

describe.each(OBJECT_PROBES)('%s', (id) => {
  it.each(TEXT_FORMATS)('-T%s equals native', (fmt) => {
    const { out, err } = portProbe(id, fmt);
    expect(out).toBe(nativeProbe(id, fmt));
    expect(err).toBe(HTML_PORT_MESSAGES.get(id) ?? nativeProbeErr(id));
  });
});

it.each(TEXT_FORMATS)("y15 -T%s: only the parser's kept `edge [key=k]` differs (#379)", (fmt) => {
  const port = portProbe('dot-y15-edgedefkey', fmt).out;
  expect(port).toContain('\tedge [key=k];\n');
  expect(port.replace('\tedge [key=k];\n', '')).toBe(nativeProbe('dot-y15-edgedefkey', fmt));
});

/** `name=value` of what a node of `src`, written in the root, prints. Nothing is laid out. */
function nodePrints(src: string, name: string): string[] {
  const g = parse(src);
  const layout = new Set(['pos', 'width', 'height']);
  return nondefaultEntries(nodeRecord(g.nodes.get(name)!, undefined), nodeDefaultsAt(g))
    .filter((e) => !layout.has(e.name))
    .map((e) => `${e.name}=${e.value}`);
}

describe('write_nondefault_attrs: node values against the defaults of the scope', () => {
  it('leaves out a value equal to the default, its own or not', () => {
    expect(nodePrints('digraph { node [color=red]; a [color=red]; b }', 'a')).toEqual([]);
    expect(nodePrints('digraph { node [color=red]; a [color=red]; b }', 'b')).toEqual([]);
  });

  it('prints an empty value for a node older than the default', () => {
    expect(nodePrints('digraph { a; node [color=red]; b }', 'a')).toEqual(['color=']);
  });

  it('prints the default a node was created with once it changed', () => {
    const src = 'digraph { node [shape=house]; A; node [shape=invhouse]; B }';
    expect(nodePrints(src, 'A')).toEqual(['shape=house']);
    expect(nodePrints(src, 'B')).toEqual([]);
  });

  it('tells an html value from a plain one with the same text', () => {
    expect(nodePrints('digraph { node [tooltip=x]; a [tooltip=<x>] }', 'a')).toEqual([`tooltip=${HTML_STRING_MARK}x`]);
  });

  it('gives a node the label "\\N" the root dictionary starts with', () => {
    expect(nodePrints('digraph { a }', 'a')).toEqual([]);
    expect(nodePrints('digraph { a; node [label=q] }', 'a')).toEqual(['label=\\N']);
  });
});

describe('not_default_attrs', () => {
  const defaults = new Map([['color', 'red'], ['style', '']]);

  it('is false when every value is the default, an absent one being empty', () => {
    expect(notDefaultAttrs(new Map([['color', 'red']]), defaults)).toBe(false);
    expect(notDefaultAttrs(new Map([['color', 'red'], ['shape', '']]), defaults)).toBe(false);
  });

  it('is true for a value that differs, and for a default the node lacks', () => {
    expect(notDefaultAttrs(new Map([['color', 'blue']]), defaults)).toBe(true);
    expect(notDefaultAttrs(new Map(), defaults)).toBe(true);
  });
});

/** The only edge of `src`, with the root's edge defaults. */
function onlyEdge(src: string): { e: Edge; defaults: ReadonlyMap<string, string> } {
  const g = parse(src);
  return { e: g.edges[0]!, defaults: edgeDefaultsAt(g) };
}

describe('write_edge_name and the entries after it', () => {
  it('answers with the key, which the sorted entries then leave out, as they do the ports', () => {
    const { e, defaults } = onlyEdge('digraph { a:n -> b:s [key=k, color=red] }');
    expect(edgeKey(e, defaults)).toBe('k');
    expect(edgeEntries(e, undefined, defaults)).toEqual([{ name: 'color', value: 'red' }]);
  });

  it('answers with nothing for no key, an empty one, and one agnameof has no text for', () => {
    const keys = ['', '[key=""]', '[key=<>]', '[key="%x"]', '[key=<%x>]'];
    for (const src of keys.map((k) => `digraph { a -> b ${k} }`)) {
      const { e, defaults } = onlyEdge(src);
      expect(edgeKey(e, defaults)).toBe('');
      expect(edgeEntries(e, undefined, defaults)).toEqual([]);
    }
  });

  it('prints the name of an edge the API named', () => {
    const g = parse('digraph { a; b }');
    addEdge(g, g.nodes.get('a')!, g.nodes.get('b')!, 'ab1');
    expect(renderFormat(g, 'dot', 'dot')).toMatch(/\ta -> b\t\[key=ab1,\n\t\tpos="[^"]*"\];\n/);
  });

  it('keeps a `key` attribute of a named edge among the entries', () => {
    const g = parse('digraph { a; b }');
    const e = addEdge(g, g.nodes.get('a')!, g.nodes.get('b')!, 'ab1');
    e.attrs.set('key', 'other');
    expect(edgeKey(e, new Map())).toBe('ab1');
    expect(edgeEntries(e, undefined, new Map())).toEqual([{ name: 'key', value: 'other' }]);
  });
});

describe('write_port reads the edge\'s own value', () => {
  const lines = portProbe('dot-x05-portdef', 'dot').out.split('\n');

  it('not a default declared after the edge', () => {
    expect(lines).toContain('\ta -> b\t[pos="e,27,36.104 27,71.697 27,64.407 27,55.726 27,47.536"];');
  });

  it('but the default it was created with, unless its own value is empty', () => {
    expect(lines).toContain('\tc:s -> d:n\t[pos="e,99,36 99,72 99,60.625 99,55.315 99,47.447"];');
    expect(lines).toContain('\te:s -> f\t[pos="e,171,36.186 171,72 171,64.057 171,55.444 171,47.516"];');
  });
});

describe('write_port: an empty value is no port, an empty half is one', () => {
  const lines = portProbe('dot-w06-emptyports', 'dot').out.split('\n').map((l) => l.trim().split('\t')[0]);

  it.each(['a -> b:"":n', 'c:"":"" -> d', 'e -> f:n:""'])('%s', (line) => {
    expect(lines).toContain(line);
  });
});

describe('write_node_test', () => {
  it('leaves a node with an edge and only root defaults to the edge statement', () => {
    const { out } = portProbe('dot-x07-defnode', 'dot');
    expect(out).toMatch(/^\ta -> a\t\[/m);
    expect(out).not.toMatch(/^\ta\b(?! ->)/m);
  });

  it('declares such a node when it has no edge', () => {
    expect(portProbe('dot-x08-nodefault', 'dot').out).toContain('\ta;\n');
  });
});
