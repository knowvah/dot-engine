// SPDX-License-Identifier: EPL-2.0
//
// Corpus 2759 and 2759_1 (upstream issue 2759). A node in a `rank=same`
// subgraph leaves the cluster that also lists it. Until graphviz!5195 the
// cluster was ranked with the node first, which left the layout with an empty
// rank: graphviz 16.1.0 crashed on it, 16.1.1 tests that rank's leader for
// NULL (upstream d49e3a529, 9fca64d0f, 8e06a6261, ca3353d80, 1a77ac9df), and
// the port threw before issue #160. Since !5195 (issue #376) the rank set is
// collapsed first, so the clusters are ranked without the node, no rank is
// empty and no warning is printed. What the two inputs test now is that
// order. The empty rank guards have their own tests in
// position-ycoords.branch.test.ts and position-bbox.branch.test.ts.
//
// NATIVE_*_PLAIN are the carried 16.1.3 oracle's stdout
// (`GVBINDIR=/tmp/ghl1613-carried`), captured 2026-12-12; its stderr is empty.
// @see https://gitlab.com/graphviz/graphviz/-/issues/2759
// @see lib/dotgen/rank.c:collapse_sets
import { afterEach, describe, expect, test } from 'vitest';
import { parse } from '../../parser/index.js';
import { render } from '../../render/index.js';
import { agseterrf } from '../../common/agerr.js';

/** Verbatim copy of graphviz tests/2759.dot (the `\t` is a tab in the file). */
const SRC_2759 = `digraph{0[0=0]0->0[label=0]{subgraph cluster{{0[0=0]}A00000000{Act000[0=0]}A\tAct004->A00000000}}{Act000->Act004[0=0]rank=same}}
`;

/** Verbatim copy of graphviz tests/2759_1.dot. */
const SRC_2759_1 = `// based on  https://gitlab.com/graphviz/graphviz/-/work_items/2759
digraph {
  0 -> 0 [label=0]
  {
    subgraph cluster {
      A00000000
      Act000 
      A Act004 -> A00000000
    }
  }
  {Act000 -> Act004 rank=same}
}
`;

const NATIVE_2759_PLAIN = `graph 1 4.4926 1.7361
node 0 0.59722 0.47222 0.75 0.5 0 solid ellipse black lightgrey
node A00000000 2.3611 0.47222 1.5733 0.5 A00000000 solid ellipse black lightgrey
node Act000 3.9444 1.4861 1.0963 0.5 Act000 solid ellipse black lightgrey
node A 3.7778 0.47222 0.75 0.5 A solid ellipse black lightgrey
node Act004 2.3611 1.4861 1.0963 0.5 Act004 solid ellipse black lightgrey
edge 0 0 7 0.9506 0.56644 1.0976 0.57294 1.2222 0.54153 1.2222 0.47222 1.2222 0.42999 1.1759 0.40183 1.1065 0.38774 0 1.2708 0.47222 solid black
edge Act000 Act004 4 3.3917 1.4861 3.2842 1.4861 3.1766 1.4861 3.0691 1.4861 solid black
edge Act004 A00000000 4 2.3611 1.2335 2.3611 1.1281 2.3611 1.0014 2.3611 0.88249 solid black
stop
`;

const NATIVE_2759_1_PLAIN = `graph 1 4.0203 1.7361
node 0 0.375 1.4861 0.75 0.5 0 solid ellipse black lightgrey
node A00000000 1.8889 0.47222 1.5733 0.5 A00000000 solid ellipse black lightgrey
node Act000 3.4722 1.4861 1.0963 0.5 Act000 solid ellipse black lightgrey
node A 3.3056 0.47222 0.75 0.5 A solid ellipse black lightgrey
node Act004 1.8889 1.4861 1.0963 0.5 Act004 solid ellipse black lightgrey
edge 0 0 7 0.72838 1.5803 0.87539 1.5868 1 1.5554 1 1.4861 1 1.4439 0.95373 1.4157 0.88431 1.4016 0 1.0486 1.4861 solid black
edge Act000 Act004 4 2.9195 1.4861 2.8119 1.4861 2.7044 1.4861 2.5969 1.4861 solid black
edge Act004 A00000000 4 1.8889 1.2335 1.8889 1.1281 1.8889 1.0014 1.8889 0.88249 solid black
stop
`;

describe('corpus 2759 (a rank set that follows a cluster sharing its nodes)', () => {
  afterEach(() => {
    agseterrf(null);
  });

  test.each([
    ['2759', SRC_2759, NATIVE_2759_PLAIN],
    ['2759_1', SRC_2759_1, NATIVE_2759_1_PLAIN],
  ])('%s -Tplain equals native and nothing is printed', (_id, src, native) => {
    const pieces: string[] = [];
    agseterrf((m) => { pieces.push(m); });
    const out = render(parse(src), 'plain', { engine: 'dot' });
    expect(out).toBe(native);
    expect(pieces).toEqual([]);
  });
});
