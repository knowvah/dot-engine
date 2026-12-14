// SPDX-License-Identifier: EPL-2.0
/**
 * A graph or subgraph name whose text starts with LOCALNAMEPREFIX is
 * anonymous (issue #194). `agmapnametoid` skips the string map for it, takes
 * an anonymous id and records name → id in the internal map, where a later use
 * of the name in the same parse finds it. `endgraph` drops those names when
 * the parse ends, so `agnameof` prints `%<id>`.
 *
 * Every native ref is the carried oracle's own output (ADR-0003), written by
 * the harness's `recapture.sh`: `-Kdot -Tjson` and `-Tcmapx` stdout per probe,
 * and the stderr of `neato-warn` (`-Kneato`) and `clusters` (`-Kdot`). What
 * each probe reaches is in the harness's `survey.md`.
 * @see lib/cgraph/id.c:agmapnametoid
 * @see lib/cgraph/imap.c:aginternalmaplookup
 * @see lib/cgraph/imap.c:aginternalmapclearlocalnames
 * @see lib/cgraph/grammar.y:endgraph
 * @see lib/cgraph/subg.c:agsubg
 */
import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { probeHarness } from '../../test/helpers/native-probe.js';
import { renderFormat } from '../../test/helpers/render-format.js';
import { agseterrf } from '../common/agerr.js';
import type { EngineName } from '../gvc/context.js';
import type { Graph } from '../model/graph.js';
import { parse, parseRendered } from './index.js';

const HARNESS_194 = new URL('../../plans/issue-194-percent-anon-names/harness/', import.meta.url);
const read = (name: string): string => readFileSync(new URL(name, HARNESS_194), 'utf8');
const source = (name: string): string => read(`probes/${name}.gv`);
const native = (name: string, suffix: string): string => read(`native/${name}.${suffix}`);

/** Not a probe of graph names: `oos-node` holds a `%` node (issue #284, below). */
const OUT_OF_SCOPE_PREFIX = 'oos-';
const PROBE_COUNT = 22;
const PROBES = readdirSync(new URL('probes/', HARNESS_194))
  .filter((f) => f.endsWith('.gv') && !f.startsWith(OUT_OF_SCOPE_PREFIX))
  .map((f) => f.replace(/\.gv$/, ''))
  .sort();

interface JsonNames {
  readonly root: string;
  readonly subgraphs: readonly string[];
}

interface JsonGraph {
  readonly name: string;
  readonly _subgraph_cnt: number;
  readonly objects?: readonly { readonly name: string }[];
}

/** The root `name` and the subgraph names of a json output, in write_graph's order. */
const jsonNames = (text: string): JsonNames => {
  const o = JSON.parse(text) as JsonGraph;
  return { root: o.name, subgraphs: (o.objects ?? []).slice(0, o._subgraph_cnt).map((s) => s.name) };
};

/** Render `name` and return the output with every message the engine raised. */
const renderWithMessages = (
  name: string, format: string, engine: EngineName,
): { out: string; err: string } => {
  const messages: string[] = [];
  agseterrf((s) => { messages.push(s); return 0; });
  const out = renderFormat(parse(source(name)), format, engine);
  return { out, err: messages.join('') };
};

const subg = (g: Graph, ...path: string[]): Graph => {
  let cur = g;
  for (const name of path) {
    const next = cur.subgraphs.get(name);
    if (next === undefined) throw new Error(`no subgraph ${name}`);
    cur = next;
  }
  return cur;
};

afterEach(() => { agseterrf(null); });

describe('a graph name starting with LOCALNAMEPREFIX prints as native prints it', () => {
  it('reads every in-scope probe of the harness', () => {
    expect(PROBES).toHaveLength(PROBE_COUNT);
  });

  it.each(PROBES)('%s: json root and subgraph names', (name) => {
    agseterrf(() => 0);
    const got = jsonNames(renderFormat(parse(source(name)), 'json', 'dot'));
    expect(got).toEqual(jsonNames(native(name, 'dot.json')));
  });

  it.each(PROBES)('%s: cmapx', (name) => {
    agseterrf(() => 0);
    expect(renderFormat(parse(source(name)), 'cmapx', 'dot')).toBe(native(name, 'dot.cmapx'));
  });

  it('repro: the map and the json names are the anonymous ids', () => {
    expect(native('repro', 'dot.cmapx')).toBe('<map id="%1" name="%1">\n</map>\n');
    expect(jsonNames(native('repro', 'dot.json'))).toEqual({ root: '%1', subgraphs: ['%3', '%5'] });
  });
});

describe('messages name a local graph by its anonymous id', () => {
  it('neato-warn: both warnings name the root as native does', () => {
    const want = native('neato-warn', 'neato.err');
    expect(want).toContain('in graph %1 - ignored');
    expect(renderWithMessages('neato-warn', 'dot', 'neato').err).toBe(want);
  });

  // getCluster's `cluster named %c2 not found` is printed since #285 (#318 T2).
  it('clusters: the alias warning names the second cluster by its id', () => {
    const want = native('clusters', 'dot.err');
    expect(want).toBe(
      'Warning: Two clusters named %5 - the second will be ignored\nWarning: cluster named %c2 not found\n',
    );
    expect(renderWithMessages('clusters', 'dot', 'dot').err).toBe(want);
  });
});

describe('the parser gives a local graph name an anonymous id', () => {
  it('stores a local root as a nameless root is stored', () => {
    const g = parse('digraph "%foo" {}');
    expect(g.anonymous).toBe(true);
    expect(g.name).toBe('');
  });

  it('stores an html-like local root the same way', () => {
    const g = parse('digraph <%foo> {}');
    expect(g.anonymous).toBe(true);
    expect(g.name).toBe('');
  });

  it('numbers a local subgraph from the shared anonymous counter', () => {
    expect([...parse(source('repro')).subgraphs.keys()]).toEqual(['%3', '%5']);
    expect([...parse(source('edges-between')).subgraphs.keys()]).toEqual(['%5', '%9']);
  });

  it('finds the recorded id when the name is used again in one parent', () => {
    const g = parse(source('reopen'));
    expect([...g.subgraphs.keys()]).toEqual(['%3', '%7']);
    expect([...subg(g, '%3').nodes.keys()]).toEqual(['a', 'b']);
  });

  it('makes one subgraph per parent under the one id', () => {
    const g = parse(source('two-parents'));
    expect([...subg(g, 'P').subgraphs.keys()]).toEqual(['%3']);
    expect([...subg(g, 'R').subgraphs.keys()]).toEqual(['%3']);
    expect(subg(g, 'P', '%3')).not.toBe(subg(g, 'R', '%3'));
    expect([...g.subgraphs.keys()]).toEqual(['P', 'R', '%5']);
  });

  it('nests a second subgraph of the same id under the first', () => {
    const g = parse(source('nested-same'));
    expect([...g.subgraphs.keys()]).toEqual(['%3', '%5']);
    expect([...subg(g, '%3').subgraphs.keys()]).toEqual(['%3']);
  });

  it('gives a subgraph that reuses the root name the root id', () => {
    expect([...parse(source('sub-as-root')).subgraphs.keys()]).toEqual(['%1', '%3']);
  });

  it('does not reopen an anonymous subgraph through a source name of its form', () => {
    const g = parse(source('collide'));
    expect([...g.subgraphs.keys()]).toEqual(['%3', '%5', '%7']);
    expect([...subg(g, '%3').nodes.keys()]).toEqual(['a']);
    expect([...subg(g, '%5').nodes.keys()]).toEqual(['b']);
  });

  it('keeps a text name and an html-like name apart', () => {
    expect([...parse(source('html-vs-text')).subgraphs.keys()]).toEqual(['%3', '%5', '%7']);
    expect([...parse(source('html-reopen')).subgraphs.keys()]).toEqual(['%3', '%5', '%7']);
  });

  // agopen maps the root name before the graph's string dictionary holds an
  // html ref, so an html-like root name is recorded as text.
  it('records an html-like root name as text', () => {
    expect([...parse(source('html-root-text-sub')).subgraphs.keys()]).toEqual(['%1', '%3']);
    expect([...parse(source('html-root-html-sub')).subgraphs.keys()]).toEqual(['%3', '%5']);
    expect([...parse(source('text-root-html-sub')).subgraphs.keys()]).toEqual(['%3', '%5']);
  });

  it('leaves a name with the prefix elsewhere, and an empty name, as names', () => {
    const infix = parse(source('ctl-infix'));
    expect(infix.name).toBe('foo%');
    expect(infix.anonymous).toBe(false);
    expect([...infix.subgraphs.keys()]).toEqual(['x%', '%1']);
    expect([...parse(source('ctl-empty')).subgraphs.keys()]).toEqual(['', '%1']);
  });
});

/** A `%` node name (issue #284). References: the harness of issue #321. */
describe('a node name starting with LOCALNAMEPREFIX prints as native prints it', () => {
  const harness = probeHarness(new URL('../../plans/issue-321-cgraph-names-audit/harness/', import.meta.url));

  it.each([
    'dot-n01-repro', 'dot-n02-reuse', 'dot-n03-anonroot', 'dot-n04-kinds', 'dot-n06-strict',
    'dot-n07-percent', 'dot-n08-newrank', 'dot-c04-percent', 'dot-l08-percent',
    'circo-n09', 'fdp-n09', 'neato-n09',
  ])('%s', (probe) => {
    expect(harness.port(probe)).toEqual(harness.native(probe));
  });

  const nodeNames = (src: string): string[] => [...parse(src).nodes.keys()];

  it('shares the counter with nameless subgraphs and edges', () => {
    const src = 'digraph G { subgraph cluster_a { "%n" -> b } subgraph { c } }';
    expect(nodeNames(src)).toEqual(['%1', 'b', 'c']);
    expect([...parse(src).subgraphs.keys()]).toEqual(['cluster_a', '%5']);
    const json = JSON.parse(renderFormat(parse(src), 'json')) as JsonGraph;
    expect(json.objects!.map((o) => o.name)).toEqual(['cluster_a', '%5', '%1', 'b', 'c']);
  });

  it('finds the node again by its text, in any graph', () => {
    const g = parse('digraph G { "%x" [color=red]; subgraph S { "%x" -> "%y" } }');
    expect([...g.nodes.keys()]).toEqual(['%1', '%3']);
    expect([...g.subgraphs.get('S')!.nodes.values()][0]).toBe(g.nodes.get('%1'));
  });

  it('numbers names of the form %<id> like any other, with no two alike', () => {
    expect(nodeNames('digraph { "%3" -> "%1"; "%3" }')).toEqual(['%3', '%5']);
    expect(nodeNames('digraph G { "%3"; "%1" }')).toEqual(['%1', '%3']);
  });

  it('keeps an html name apart, without its mark', () => {
    expect(nodeNames('digraph G { <%x> -> "%x" }')).toEqual(['%1', '%3']);
  });

  it('keeps a node and a subgraph of one name apart', () => {
    const g = parse('digraph G { "%x"; subgraph "%x" { a } }');
    expect([[...g.nodes.keys()], [...g.subgraphs.keys()]]).toEqual([['%1', 'a'], ['%3']]);
  });

  it('keeps the printed names when json and the draw API read xdot text back', () => {
    const g = parse('digraph { "%b" -> "%a" [label=x] }');
    const json = JSON.parse(renderFormat(g, 'json')) as { objects: { name: string; _draw_?: unknown[] }[] };
    expect(json.objects.map((o) => [o.name, o._draw_?.length])).toEqual([['%3', 2], ['%5', 2]]);
    expect([...parseRendered('digraph { "%5" -> "%3" }').nodes.keys()]).toEqual(['%5', '%3']);
  });
});
