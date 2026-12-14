// SPDX-License-Identifier: EPL-2.0
//
// graph_init reads `nodesep` and `ranksep` with one variable and stores each
// as `d2i(round(INCH2PS(xf)))`, an `int` clamped at INT_MAX (nodesep since
// c4a5c85f3, ranksep since c94f12412). Corpus 2758 (`nodesep=40000000`,
// 2.88e9 pt) makes native report `Edge length 2147483701.000000`, which is
// 2147483647 + 27 + 27: the saturated nodesep plus two 54-pt nodes' halves.
// The ranksep values are those behind the drawing heights of carried 16.1.3
// (plans/issue-358-saturating-conversions/harness/probes.txt).
// @see lib/common/input.c:660-676 (graph_init)
import { describe, expect, it } from 'vitest';
import type { Graph } from '../model/graph.js';
import { parse } from '../parser/index.js';
import { graphInit } from './graph-init.js';

const INT_MAX = 2147483647;
/** POINTS(DEFAULT_NODESEP) and POINTS(DEFAULT_RANKSEP). */
const DEFAULT_NODESEP_PT = 18;
const DEFAULT_RANKSEP_PT = 36;
/** POINTS(MIN_NODESEP), 1.44 pt rounded. */
const MIN_NODESEP_PT = 1;

/** A one-node graph with the given graph attributes, after graph_init. */
function initialised(attrs: string): Graph {
  const g = parse(`digraph { ${attrs} a }`);
  graphInit(g, true);
  return g;
}

/** GD_nodesep after graph_init of a graph with the given `nodesep`. */
function nodesepOf(value: string): number | undefined {
  return initialised(`nodesep="${value}";`).info.nodesep;
}

/** GD_ranksep after graph_init, with `nodesep` set when it is given. */
function ranksepOf(value: string, nodesep?: string): number | undefined {
  const other = nodesep === undefined ? '' : `nodesep="${nodesep}"; `;
  return initialised(`${other}ranksep="${value}";`).info.ranksep;
}

describe('graph_init: GD_nodesep is an int', () => {
  it('saturates a nodesep above INT_MAX points (corpus 2758)', () => {
    expect(nodesepOf('40000000')).toBe(INT_MAX);
  });

  it('saturates a bare number too, as corpus 2758 writes it', () => {
    expect(initialised('nodesep=40000000;').info.nodesep).toBe(INT_MAX);
  });

  it.each(['inf', '1e300', '29826162'])('saturates nodesep=%s', (value) => {
    expect(nodesepOf(value)).toBe(INT_MAX);
  });

  it('keeps the last value below the limit: 29826161 in = 2147483592 pt', () => {
    expect(nodesepOf('29826161')).toBe(2147483592);
  });

  it('raises -inf to MIN_NODESEP', () => {
    expect(nodesepOf('-inf')).toBe(MIN_NODESEP_PT);
  });

  it('leaves ordinary values alone', () => {
    expect(nodesepOf('0.25')).toBe(DEFAULT_NODESEP_PT);
    expect(nodesepOf('1.5')).toBe(108);
  });

  it('is 0 for nan, which the (int) cast gives on arm64', () => {
    expect(nodesepOf('nan')).toBe(0);
  });
});

describe('graph_init: GD_ranksep is an int', () => {
  it.each(['40000000', '29826162', 'inf', '1e300', '1e400'])('saturates ranksep=%s', (value) => {
    expect(ranksepOf(value)).toBe(INT_MAX);
  });

  it('keeps the last value below the limit', () => {
    expect(ranksepOf('29826161')).toBe(2147483592);
  });

  it('is 0 for nan: it passes the MIN_RANKSEP floor, and the cast gives 0', () => {
    expect(ranksepOf('nan')).toBe(0);
  });
});

describe('graph_init: ranksep is read by sscanf("%lf")', () => {
  it('is the default when the attribute is missing, whatever nodesep is', () => {
    expect(initialised('').info.ranksep).toBe(DEFAULT_RANKSEP_PT);
    expect(initialised('nodesep=2;').info.ranksep).toBe(DEFAULT_RANKSEP_PT);
  });

  it.each(['', '  ', '\t\v'])('keeps the nodesep value for blank %j (EOF, not 0)', (value) => {
    expect(ranksepOf(value)).toBe(DEFAULT_NODESEP_PT);
    expect(ranksepOf(value, '2')).toBe(144);
  });

  it('keeps what late_double made of nodesep: its floor, or a nan', () => {
    // 0.02 in is below MIN_RANKSEP too (1.44 pt), and a nan passes that floor.
    expect(ranksepOf('', '0.01')).toBe(1);
    expect(ranksepOf('', 'nan')).toBe(0);
  });

  // The symbol is on the root once any scope declares it, with the empty
  // default, so sscanf reads a blank value. Native draws `a->b` 98pt high with
  // the first three, as with ranksep="", and 116pt without the attribute.
  it.each([
    'subgraph s { ranksep=2 }',
    'subgraph s { graph [ranksep=2] }',
    'subgraph s { subgraph t { ranksep="2 equally" } }',
  ])('keeps the nodesep value when only a subgraph declares it: %s', (sub) => {
    const g = initialised(`${sub};`);
    expect(g.info.ranksep).toBe(DEFAULT_NODESEP_PT);
    expect(g.info.exact_ranksep).toBeUndefined();
    expect(initialised(`nodesep=2; ${sub};`).info.ranksep).toBe(144);
  });

  it('reads the value of the root when a subgraph declares another', () => {
    expect(initialised('ranksep=1; subgraph s { ranksep=2 };').info.ranksep).toBe(72);
  });

  it.each(['abc', '-', ' equally'])('is the default for %j, which holds no number', (value) => {
    expect(ranksepOf(value, '2')).toBe(DEFAULT_RANKSEP_PT);
  });

  it('sets exact_ranksep for `equally` without a number', () => {
    expect(initialised('ranksep=" equally";').info.exact_ranksep).toBe(true);
  });

  it.each([['1.5abc', 108], ['  2', 144], ['1e-400', 1]])('reads the number in %j', (value, pt) => {
    expect(ranksepOf(value)).toBe(pt);
  });

  it('raises a value below MIN_RANKSEP to it', () => {
    expect(ranksepOf('-3')).toBe(1);
    expect(ranksepOf('-inf')).toBe(1);
  });

  it('reads a hexadecimal number', () => {
    expect(ranksepOf('0x1')).toBe(72);
  });

  it('reads the number before `equally` and sets exact_ranksep', () => {
    const g = initialised('ranksep="1.5 equally";');
    expect(g.info.ranksep).toBe(108);
    expect(g.info.exact_ranksep).toBe(true);
    // Nothing writes the field otherwise; its readers take undefined as false.
    expect(initialised('ranksep=1.5;').info.exact_ranksep).toBeUndefined();
  });
});
