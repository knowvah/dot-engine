// SPDX-License-Identifier: EPL-2.0
/**
 * What agwrite prints for a graph's attributes and which anonymous subgraphs it
 * leaves out (#260, #262, #293, #294, #305, #315, #320). Expected texts are
 * native's: each probe's whole output, and a hand-read line for each branch.
 * @see lib/cgraph/write.c:write_dict, irrelevant_subgraph
 */
import { describe, expect, it } from 'vitest';
import { auditFile, nativeProbe, nativeProbeErr, portProbe, TEXT_FORMATS } from '../../../test/helpers/audit-320.js';
import { renderFormat } from '../../../test/helpers/render-format.js';
import { HTML_STRING_MARK } from '../../common/html-string.js';
import { Graph } from '../../model/graph.js';
import { parse } from '../../parser/index.js';
import { dictEntries, EDGE_DICT, graphDict, irrelevantSubgraph, NODE_DICT, type AttrDict } from './graph-dict.js';

const GRAPH_PROBES = [
  'dot-c262-1', 'dot-c262-2', 'dot-c262-3', 'dot-c262-4', 'dot-c262-html', 'dot-x25-grapheqn',
  'dot-y09-reopenpin', 'dot-z02-nestanon',
  'dot-c293-draw', 'dot-c293-empty', 'dot-c293-ldraw', 'patchwork-c293-ldraw', 'dot-x22-xdotdraw',
  'dot-x27-invisclust',
  'dot-c294-1', 'dot-c294-2', 'dot-c294-3',
  'dot-c305-1', 'dot-c305-2', 'dot-c305-3', 'dot-c305-draw', 'dot-x13-bblate', 'dot-y07-pincluster',
  'neato-c260-endpoint', 'neato-c260-local', 'circo-y08-labelpin', 'dot-z01-htmlnest',
  'dot-x01-nodeempty', 'dot-x04-edgeempty', 'dot-y06-printsub', 'dot-w04-htmlempty',
  'dot-x09-anon', 'dot-x10-anonlate', 'dot-x11-anonnest', 'dot-y02-htmlanon', 'dot-y11-anonclust',
  'circo-c315', 'twopi-c315', 'sfdp-c315', 'fdp-y11-anonclust', 'dot-v04-localname',
];

describe.each(GRAPH_PROBES)('%s', (id) => {
  it.each(TEXT_FORMATS)('-T%s equals native', (fmt) => {
    expect(portProbe(id, fmt)).toEqual({ out: nativeProbe(id, fmt), err: nativeProbeErr(id) });
  });
});

it("y12: a pinned xdotversion prints; native's version rule is gvrender_core_dot.c's", () => {
  const native = nativeProbe('dot-y12-anonxdot', 'xdot').replace('xdotversion=1.5', 'xdotversion=1.7');
  expect(portProbe('dot-y12-anonxdot', 'xdot').out).toBe(native);
});

/** The subgraph of `src` at this path of names, or the root. */
function at(src: string, ...path: string[]): Graph {
  return path.reduce<Graph>((g, name) => {
    const sg = g.subgraphs.get(name);
    if (sg === undefined) throw new Error(`fixture has no subgraph ${name}`);
    return sg;
  }, parse(src));
}

const NONE = new Map<Graph, Map<string, string>>();
const GRAPH = graphDict(NONE);
/** `name=value` of every entry write_dict would print. */
const printed = (g: Graph, dict: AttrDict = GRAPH, top = g.parent === null): string[] =>
  dictEntries(g, top, dict).map((e) => `${e.name}=${e.value}`);

describe('write_dict: which symbols print', () => {
  it('a non-empty local value always does, equal to the inherited one or not', () => {
    expect(printed(at('digraph { foo=x; subgraph s { foo=x } }', 's'))).toEqual(['foo=x']);
  });

  it('an inherited value does not', () => {
    expect(printed(at('digraph { foo=x; subgraph s { a } }', 's'))).toEqual([]);
  });

  it('an empty value of the graph being written needs print', () => {
    expect(printed(at('digraph { foo="" }'))).toEqual(['foo=']);
    expect(printed(at('digraph { subgraph s { foo="" } }'))).toEqual([]);
  });

  // native: harness/subg (subg-write.c lays out and renders the subgraph itself)
  it.each([['s', 'dot'], ['s', 'xdot'], ['t', 'dot'], ['t', 'xdot']])(
    'a subgraph written by itself shows what its parents hold: %s -T%s', (name, fmt) => {
      const g = parse(auditFile('subg/inherit.gv'));
      const s = g.subgraphs.get('s')!;
      expect(renderFormat(name === 's' ? s : s.subgraphs.get('t')!, fmt, 'osage'))
        .toBe(auditFile(`subg/inherit.${name}.${fmt}`));
    });

  it('a subgraph being written skips its empty value whatever the parents hold', () => {
    const s = at('digraph { foo=x; subgraph s { foo="" } }', 's');
    expect(printed(s, GRAPH, true)).toEqual([]);
    expect(printed(s)).toEqual(['foo=']);
  });

  it('an empty value under an empty root one prints unless the root body declared it', () => {
    expect(printed(at('digraph { foo=""; subgraph s { foo="" } }', 's'))).toEqual([]);
    expect(printed(at('digraph { subgraph r { foo=x } subgraph s { foo="" } }', 's'))).toEqual(['foo=']);
  });

  it('an empty value looks at the nearest symbol only', () => {
    const src = 'digraph { foo=""; subgraph s { foo=""; subgraph t { foo="" } } }';
    expect(printed(at(src, 's', 't'))).toEqual(['foo=']);
  });

  it('`<>` is empty too', () => {
    expect(printed(at('digraph { foo=<>; subgraph s { foo=<> } }', 's'))).toEqual([]);
    expect(printed(at('digraph { foo=<> }'))).toEqual([`foo=${HTML_STRING_MARK}`]);
  });

  it('a pinned value prints, the empty default included', () => {
    expect(printed(at('digraph { foo=x; subgraph s { a } foo=y }', 's'))).toEqual(['foo=x']);
    expect(printed(at('digraph { subgraph s { a } foo=y }', 's'))).toEqual(['foo=']);
  });

  it('a value the render stored prints as a local one', () => {
    const s = at('digraph { bb="1,1,1,1"; subgraph s { a } }', 's');
    expect(printed(s)).toEqual([]);
    expect(printed(s, graphDict(new Map([[s, new Map([['bb', '0,0,9,9']])]])))).toEqual(['bb=0,0,9,9']);
  });

  it('a root built through the API holds what it was given', () => {
    const g = new Graph('G', 'directed');
    g.attrs.set('foo', 'x');
    expect(printed(g)).toEqual(['foo=x']);
  });
});

describe('write_dict: node and edge statements', () => {
  it('the root holds label="\\N" until a root statement replaces it', () => {
    expect(printed(at('digraph { a }'), NODE_DICT)).toEqual(['label=\\N']);
    expect(printed(at('digraph { node [label=x] }'), NODE_DICT)).toEqual(['label=x']);
    expect(printed(at('digraph { subgraph s { a } }', 's'), NODE_DICT)).toEqual([]);
    expect(printed(at('digraph { subgraph s { a } }', 's'), NODE_DICT, true)).toEqual(['label=\\N']);
  });

  it("an empty default repeats the root's only where the root printed it", () => {
    const src = 'digraph { node [foo=""]; edge [foo=""]; subgraph s { node [foo=""]; edge [foo=""] } }';
    expect(printed(at(src, 's'), NODE_DICT)).toEqual([]);
    expect(printed(at(src, 's'), EDGE_DICT)).toEqual([]);
    expect(printed(at('digraph { subgraph s { node [foo=""]; edge [foo=""] } }', 's'), NODE_DICT)).toEqual(['foo=']);
    expect(printed(at('digraph { subgraph s { node [label=""] } }', 's'), NODE_DICT)).toEqual(['label=']);
  });
});

describe('irrelevant_subgraph', () => {
  const ANON = '%1';

  it('a named subgraph, or a root, is never left out', () => {
    expect(irrelevantSubgraph(at('digraph G { subgraph s { a } }', 's'), NONE)).toBe(false);
    expect(irrelevantSubgraph(at('digraph { a }'), NONE)).toBe(false);
  });

  it('a subgraph named `""` is named, and one whose name starts with `%` is not', () => {
    const subgraphs = [...parse('digraph G { subgraph "" { a } subgraph "%x" { b } }').subgraphs.values()];
    expect(subgraphs.map((s) => irrelevantSubgraph(s, NONE))).toEqual([false, true]);
  });

  it('a block whose values equal its parent’s is', () => {
    expect(irrelevantSubgraph(at('digraph G { foo=x; { foo=x; a } }', ANON), NONE)).toBe(true);
  });

  it('a block that differs, on either side, is not', () => {
    expect(irrelevantSubgraph(at('digraph G { { rank=same; a } }', ANON), NONE)).toBe(false);
    expect(irrelevantSubgraph(at('digraph G { { a } rank=same }', ANON), NONE)).toBe(false);
  });

  it('a stored value counts', () => {
    const g = at('digraph G { { a } }', ANON);
    expect(irrelevantSubgraph(g, new Map([[g.root, new Map([['bb', '0,0,1,1']])]]))).toBe(false);
  });

  it('so does one stored on the block alone, a cluster included', () => {
    const same = at('digraph G { cluster=true; { a } }', ANON);
    expect(irrelevantSubgraph(same, NONE)).toBe(true);
    expect(irrelevantSubgraph(same, new Map([[same, new Map([['bb', '0,0,1,1']])]]))).toBe(false);
  });

  it('the html flag does not', () => {
    expect(irrelevantSubgraph(at('digraph G { foo=<a>; { foo="a"; b } }', ANON), NONE)).toBe(true);
  });

  it('a node or edge default keeps it', () => {
    expect(irrelevantSubgraph(at('digraph G { { node [foo=x]; a } }', ANON), NONE)).toBe(false);
    expect(irrelevantSubgraph(at('digraph G { { edge [foo=x]; a } }', ANON), NONE)).toBe(false);
  });
});
