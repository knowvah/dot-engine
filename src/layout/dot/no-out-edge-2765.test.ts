// SPDX-License-Identifier: EPL-2.0
//
// Corpus 2765 and 2765_1 (upstream issue 2765): `concentrate=true`, record
// ports that do not exist, and a repeated edge out of a cluster. Until
// graphviz!5212, concentration orphaned the first virtual node of the repeated
// `:Target` edge's chain: no in edge, no out edge. Graphviz 16.1.0 read
// `ND_out(v).list[0]` of that node in `make_regular_edge` and crashed; 16.1.1
// drew neither `:Target` edge (issue #161).
//
// With graphviz!5212 (carried patches 0004 to 0006, issue #378) the orphan is
// gone: class2 marks the second `:Target` edge IGNORED instead of merging it,
// and mergevirtual keeps edges at different ports apart. The first `:Target`
// edge is drawn, and native writes the second as a bare ` solid black` line.
// The dead end itself is covered on chains cut by hand, in
// edge-route-chain.dead-end.test.ts.
//
// NATIVE_*_PLAIN are the stdout of the carried 16.1.3 build
// (`GVBINDIR=/tmp/ghl1613-carried`), and NATIVE_2765_STDERR its stderr, captured
// 2026-12-13; it exits 0 on both. The syntax lines name the input, which is a
// file path in native and `input` here. On 2765_1 (`:n` ports) it prints nothing.
// @see https://gitlab.com/graphviz/graphviz/-/issues/2765
// @see lib/dotgen/class2.c:class2
// @see lib/dotgen/conc.c:mergevirtual
import { describe, expect, test } from 'vitest';
import { renderStderr } from '../../../test/helpers/stderr.js';

/** Verbatim copy of graphviz tests/2765.dot. */
const SRC_2765 = `digraph{concentrate=true;node[shape=record]{0[0=""]}[0=""][0=""]{0[0=""]}subgraph cluster{0[]Ho0er0tra0eTo0top[label="|<Target>"]}Ho0erTo0light[]Ho0er0tra0eTo0top:0->Ho0er0est:0Ho0er0tra0eTo0top:Target->Ho0er0est:0Ho0er0tra0eTo0top:0->Ho0erTo0light:0Ho0er0tra0eTo0top:Target->Ho0er0est:0Ho0erTo0light->Ho0er0est}
`;

/** Verbatim copy of graphviz tests/2765_1.dot. */
const SRC_2765_1 = `// based on https://gitlab.com/graphviz/graphviz/-/work_items/2765
digraph {
  concentrate=true;
  node [shape=record]
  subgraph cluster{
    Ho0er0tra0eTo0top [label="|<Target>"]
  }
  Ho0erTo0light
  Ho0er0tra0eTo0top:n -> Ho0er0est:n
  Ho0er0tra0eTo0top:Target -> Ho0er0est:n
  Ho0er0tra0eTo0top:n -> Ho0erTo0light:n
  Ho0er0tra0eTo0top:Target -> Ho0er0est:n
  Ho0erTo0light -> Ho0er0est
}
`;

const NATIVE_2765_PLAIN = `graph 1 2.1944 2.7639
node 0 0.59722 2.2847 0.75 0.51389 "\\N" solid record black lightgrey
node Ho0er0tra0eTo0top 1.5972 2.2847 0.75 0.51389 "|<Target>" solid record black lightgrey
node Ho0erTo0light 0.69444 1.2708 1.3779 0.51389 "\\N" solid record black lightgrey
node Ho0er0est 1.2361 0.25694 1.0214 0.51389 "\\N" solid record black lightgrey
edge Ho0er0tra0eTo0top Ho0erTo0light 4 1.5876 2.0223 1.5118 1.8674 1.3879 1.7326 1.2562 1.6215 solid black
edge Ho0er0tra0eTo0top Ho0er0est 8 1.7778 1.2569 1.7431 1.0384 1.6351 0.81964 1.5245 0.64266 1.6909 2.0304 1.7537 1.8286 1.8181 1.5391 1.7778 1.2847 solid black
edge Ho0er0tra0eTo0top Ho0er0est 4 1.7812 2.0208 1.7812 1.6937 1.829 1.6079 1.7778 1.2847 solid black
 solid black
edge Ho0erTo0light Ho0er0est 4 0.82557 1.0182 0.88678 0.9068 0.9611 0.77149 1.0296 0.64679 solid black
stop
`;

const NATIVE_2765_1_PLAIN = `graph 1 2.1889 2.7639
node Ho0er0tra0eTo0top 1.5917 2.2847 0.75 0.51389 "|<Target>" solid record black lightgrey
node Ho0erTo0light 0.68894 1.2708 1.3779 0.51389 "\\N" solid record black lightgrey
node Ho0er0est 1.2306 0.25694 1.0214 0.51389 "\\N" solid record black lightgrey
edge Ho0er0tra0eTo0top Ho0erTo0light 10 1.5917 2.5486 1.5917 2.7154 1.851 2.6548 1.9667 2.5347 2.1231 2.3725 2.0937 2.2139 1.9667 2.0278 1.6592 1.5772 0.87939 2.0206 0.71832 1.6827 solid black
edge Ho0er0tra0eTo0top Ho0er0est 11 1.7723 1.2569 1.7178 0.91322 1.3633 0.91243 1.2593 0.6674 1.5917 2.5486 1.5917 2.7154 1.851 2.6548 1.9667 2.5347 2.1759 2.3177 1.7729 1.2885 1.7723 1.2847 solid black
edge Ho0er0tra0eTo0top Ho0er0est 4 1.7757 2.0208 1.7757 1.6937 1.8235 1.6079 1.7723 1.2847 solid black
 solid black
edge Ho0erTo0light Ho0er0est 4 0.82006 1.0182 0.88127 0.9068 0.95559 0.77149 1.0241 0.64679 solid black
stop
`;

const SYNTAX_LINE =
  "Warning: syntax ambiguity - badly delimited number '0H' in line 1 of input splits into two tokens\n";
const NATIVE_2765_STDERR = `${SYNTAX_LINE.repeat(4)}Warning: node Ho0er0tra0eTo0top, port 0 unrecognized
Warning: node Ho0erTo0light, port 0 unrecognized
Warning: node Ho0er0tra0eTo0top, port 0 unrecognized
Warning: node Ho0er0est, port 0 unrecognized
Warning: node Ho0er0est, port 0 unrecognized
Warning: node Ho0er0est, port 0 unrecognized
`;

describe('corpus 2765 (a repeated edge out of a cluster under concentrate)', () => {
  test.each([
    ['2765', SRC_2765, NATIVE_2765_PLAIN, NATIVE_2765_STDERR],
    ['2765_1', SRC_2765_1, NATIVE_2765_1_PLAIN, ''],
  ])('%s -Tplain and its stderr equal native 16.1.3', (_id, src, stdout, stderr) => {
    expect(renderStderr(src, 'dot', 'plain')).toEqual({ stdout, stderr, error: null });
  });
});
