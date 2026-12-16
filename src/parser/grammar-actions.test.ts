// SPDX-License-Identifier: EPL-2.0
/**
 * What the actions of `grammar.y` do with node lists, joined strings, subgraph
 * attributes and macro names (issue #321). The references are the carried
 * oracle's own output (ADR-0003), written by the harness's `recapture.sh`; what
 * each probe reaches is in the harness's `survey.md`.
 * @see lib/cgraph/grammar.y
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { probeHarness, withMessages } from '../../test/helpers/native-probe.js';
import { renderFormat } from '../../test/helpers/render-format.js';
import { HTML_STRING_MARK } from '../common/html-string.js';
import { agseterrf } from '../common/agerr.js';
import type { Graph } from '../model/graph.js';
import type { NodeId, ParsedGraph } from './ast.js';
import { parse as peggyParse } from './dot.js';
import { parse, ParseError } from './index.js';

const HARNESS = new URL('../../plans/issue-321-cgraph-names-audit/harness/', import.meta.url);
const harness = probeHarness(HARNESS);

const edgesOf = (g: Graph): string[] => g.edges.map((e) => `${e.tail.name}${e.head.name}`);
const portsOf = (g: Graph): (string | undefined)[][] =>
  g.edges.map((e) => [e.attrs.getRaw('tailport'), e.attrs.getRaw('headport')]);

describe('a probe renders as native renders it', () => {
  it.each([
    'dot-l01-nodelist', 'dot-l02-edgelist', 'dot-l03-ports', 'dot-l04-dup', 'dot-l05-subg',
    'dot-l09-strict', 'dot-l10-html', 'fdp-l11', 'osage-l11',
    'dot-c01-concat', 'dot-c02-html', 'dot-c03-html2', 'dot-c06-keyconcat',
    'dot-s01-subgattr', 'dot-s02-subgattr2', 'dot-s03-macro', 'dot-s04-nodeport', 'dot-s05-reopen',
    'dot-s07-emptysub', 'dot-s09-junk', 'dot-s10-strictself', 'dot-s11-chain', 'dot-s12-subghtml', 'dot-p05-htmlport', 'dot-p06-emptyport',
  ])('%s', (probe) => {
    expect(harness.port(probe)).toEqual(harness.native(probe));
  });
});

it('plain-ext writes an html port in brackets', () => {
  // `dot -Tplain-ext` on the carried oracle.
  const edges = renderFormat(parse(harness.source('dot-p05-htmlport')), 'plain-ext')
    .split('\n').filter((l) => l.startsWith('edge')).map((l) => l.split(' ').slice(1, 3));
  expect(edges).toEqual([['a:<s>', 'b:<n>'], ['c:"s:e"', 'd:<w>'], ['r:<p>', 'a']]);
});

describe('a statement bison rejects', () => {
  it.each(['dot-l06-trail', 'dot-l07-mixed', 'dot-c05-plain', 'dot-s08-aftererr'])('%s', (probe) => {
    let thrown: unknown;
    const { err } = withMessages(() => {
      try { parse(harness.source(probe)); } catch (e) { thrown = e; }
    });
    expect(thrown).toBeInstanceOf(ParseError);
    expect((thrown as ParseError).code).toBe('SYNTAX_ERROR');
    expect(err).toBe(readFileSync(new URL(`native/${probe}.err`, HARNESS), 'utf8'));
  });
});

describe('nodelist', () => {
  it('gives the attributes to every node of the list', () => {
    const g = parse('digraph { a, b:p, a [color=red] }');
    expect([...g.nodes.values()].map((n) => [n.name, n.attrs.get('color')]))
      .toEqual([['a', 'red'], ['b', 'red']]);
  });

  it('pairs every tail with every head, with the port of each', () => {
    const g = parse('digraph { a:n, b:s:e -> c:w, d }');
    expect(edgesOf(g)).toEqual(['ac', 'ad', 'bc', 'bd']);
    expect(portsOf(g)).toEqual([['n', 'w'], ['n', undefined], ['s:e', 'w'], ['s:e', undefined]]);
  });

  it('makes a repeated edge for a repeated node', () => {
    expect(edgesOf(parse('digraph { a, a -> b }'))).toEqual(['ab', 'ab']);
  });

  it('makes the nodes of a list before those of a later endpoint', () => {
    expect([...parse('digraph { a, b -> {c} -> d, e }').nodes.keys()]).toEqual(['a', 'b', 'c', 'd', 'e']);
  });

  it('puts every node of a list in the subgraph the statement is in', () => {
    const g = parse('digraph { b; subgraph S { a, b; c -> b, d } }');
    expect([...g.subgraphs.get('S')!.nodes.keys()]).toEqual(['a', 'b', 'c', 'd']);
  });
});

describe('ports', () => {
  it('joins html parts as text, and keeps the mark of a single html port', () => {
    expect(portsOf(parse('digraph { a:<n> -> b:<s>:<e> }')))
      .toEqual([[`${HTML_STRING_MARK}n`, 's:e']]);
  });

  it('takes an empty port over the default', () => {
    expect(portsOf(parse('digraph { edge [tailport=n]; a:"" -> b }'))).toEqual([['', undefined]]);
  });
});

describe('concat', () => {
  const label = (text: string): string | undefined =>
    parse(`digraph { a [label=${text}] }`).nodes.get('a')!.attrs.getRaw('label');

  it('gives plain text whatever the parts are', () => {
    expect(label('<x> + "y"')).toBe('xy');
    expect(label('"x" + <y>')).toBe('xy');
    expect(label('<x> + <y> + <z>')).toBe('xyz');
  });

  it('keeps the mark of a single html string', () => {
    expect(label('<x>')).toBe(`${HTML_STRING_MARK}x`);
  });
});

describe('empty input', () => {
  // Native prints nothing for it: agread gives no graph (AD-7 keeps the port's contract).
  it('gives an undirected graph with no name and no objects', () => {
    const g = parse(harness.source('dot-s06-empty'));
    expect({ name: g.name, kind: g.kind, nodes: g.nodes.size, edges: g.edges.length, subgraphs: g.subgraphs.size })
      .toEqual({ name: '', kind: 'undirected', nodes: 0, edges: 0, subgraphs: 0 });
    expect(harness.native('dot-s06-empty').dot).toBe('');
  });
});

describe('attributes after a subgraph', () => {
  it('declare their names and reach no node', () => {
    const g = parse('digraph { { a } [<foo>=1]; b [foo=2] }');
    expect(g.nodes.get('a')!.attrs.size).toBe(0);
    expect(g.htmlAttrNames?.node).toEqual(new Set(['foo']));
  });
});

describe('deep nesting', () => {
  const nested = (depth: number): string => `digraph ${'{'.repeat(depth + 1)}${'}'.repeat(depth + 1)}`;

  // Which depth overflows depends on the platform's stack; what a caller sees
  // must not: a graph, or the documented error.
  it.each([1000, 1500, 2000, 2499, 20_000])('%i levels give a graph or GENERIC_ERROR', (depth) => {
    let outcome: string;
    try {
      let g = parse(nested(depth));
      let seen = 0;
      while (g.subgraphs.size > 0) { g = [...g.subgraphs.values()][0]!; seen++; }
      outcome = seen === depth ? 'ok' : `${seen} levels`;
    } catch (e) {
      outcome = e instanceof ParseError && e.code === 'GENERIC_ERROR' ? 'ok' : String(e);
    }
    expect(outcome).toBe('ok');
  });
});

/** What the console shows for `src`, one entry per line printed. */
function consoleLines(src: string): string[] {
  const lines: string[] = [];
  const add = (line: string): void => { lines.push(line); };
  const warn = vi.spyOn(console, 'warn').mockImplementation(add);
  const error = vi.spyOn(console, 'error').mockImplementation(add);
  try {
    parse(src);
  } catch (e) {
    if (!(e instanceof ParseError)) throw e;
  } finally {
    warn.mockRestore();
    error.mockRestore();
  }
  return lines;
}

describe('nomacros', () => {
  const MACROS = 'Warning: attribute macros not implemented';
  const badNumber = (text: string, line: number): string =>
    `Warning: syntax ambiguity - badly delimited number '${text}' in line ${line} of input splits into two tokens`;

  it('raises one message per macro name, with no newline', () => {
    const { value, err } = withMessages(() => parse('digraph { node m = [color=red]; edge "e" = [] }'));
    expect(value.nodeDefaults.get('color')).toBe('red');
    expect(err).toBe(MACROS.repeat(2));
    expect(agseterrf(null)).toBeNull();
  });

  // Each text is what the carried oracle prints, without its `<file>: ` and with
  // `input` for the file name a number warning gives.
  it.each([
    ['the syntax error that follows', 'digraph{\nnode x=[a=b];\n a ->\n}',
      [`${MACROS}Error: syntax error in line 4 near '}'`]],
    ['the next number warning', 'digraph{\na [width=1x2=3];\nnode x=[a=b];\n b [height=2y=3];\nc -- d}',
      [badNumber('1x', 2), MACROS + badNumber('2y', 4), "Error: syntax error in line 5 near '--'"]],
    ['a wrong edge operator', 'digraph{\na [w=1x=2];\nnode x=[p=b]; c -- d }',
      [badNumber('1x', 2), `${MACROS}Error: syntax error in line 3 near '--'`]],
    ['the layout warning', 'digraph{\nnode x=[a=b]; subgraph s { layout=neato } }',
      [`${MACROS}Warning: layout attribute is invalid except on the root graph`]],
    ['another macro name', 'digraph{\na [w=1x=2];\nnode x=[p=1q=2]; node y=[]; b [h=2y=3]; }',
      [badNumber('1x', 2), badNumber('1q', 3), MACROS + MACROS + badNumber('2y', 3)]],
  ])('continues its line with %s', (_what, src, lines) => {
    expect(consoleLines(src)).toEqual(lines);
  });

  it('follows a warning about the token after the statement, which bison has read by then', () => {
    expect(consoleLines('digraph{ node x=[p=b] 3e [w=2] }')).toEqual([badNumber('3e', 1), MACROS]);
  });

  it('says nothing for a statement whose next attribute list is broken', () => {
    expect(consoleLines('digraph{ node x=[a=b] [c }')).toEqual(["Error: syntax error in line 1 near '}'"]);
  });

  it('warns once when the statement is in a subgraph the parser tries twice', () => {
    expect(consoleLines('digraph{ subgraph { node m=[a=b] } -> x }')).toEqual([MACROS]);
  });
});

describe('the tree the grammar makes', () => {
  it('has the shape ast.ts declares', () => {
    const id = (name: string, port: string | null = null): object => ({ id: name, port, compass: null });
    const src = 'strict digraph G { k=v; node [a=b]; x, y:p [c=d]; x -> { z } [e=f]; subgraph s { } [g=h] }';
    const expected: ParsedGraph = {
      type: 'graph', strict: true, directed: true, id: 'G', end: src.length,
      stmts: [
        { type: 'assign', key: 'k', value: 'v' },
        { type: 'attr', target: 'node', attrs: [{ key: 'a', value: 'b' }] },
        { type: 'node', ids: [id('x'), id('y', 'p')] as NodeId[], attrs: [{ key: 'c', value: 'd' }] },
        {
          type: 'edge', attrs: [{ key: 'e', value: 'f' }],
          nodes: [
            [id('x')] as NodeId[],
            { type: 'subgraph', id: null, stmts: [{ type: 'node', ids: [id('z')] as NodeId[], attrs: [] }] },
          ],
        },
        { type: 'subgraph', id: 's', stmts: [], attrs: [{ key: 'g', value: 'h' }] },
      ],
    };
    expect(peggyParse(src, { macroEnds: new Set() })).toEqual(expected);
  });
});
