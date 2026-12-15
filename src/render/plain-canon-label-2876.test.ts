// SPDX-License-Identifier: EPL-2.0
//
// Upstream issue 2876, `test_2876` (tests/test_regression.py:7458, graphviz
// 16.1.3, `xfail` upstream): `-Tplain` read a label after it was freed. `\N`
// and `\T` expand to label text that is in no string dictionary and needs no
// quoting, and `write_plain` canonicalised it into a buffer it had freed. The
// source is inline, not a corpus file, so it is pinned here.
//
// This is a pin, not a red test. The carried oracle has the fix (patch 0001,
// docs/known-divergences.md U1) and prints `abx` and `aby`. Pristine 16.1.3
// prints freed bytes in their place, different from run to run. Three runs of
// `GVBINDIR=/tmp/ghl1613 ~/git/graphviz-16.1.3/build/cmd/dot/dot -Tplain` gave
// (node label, edge label) = (`\x03`, `\x03`), (`\x02`, `\x02`), (`\x03`, `\x03`).
// The port's strings are values, so it prints the expanded labels. No single
// guard decides the output (#357 T3).
//
// Native carried 16.1.3's stdout; stderr is empty:
//   GVBINDIR=/tmp/ghl1613-carried \
//     ~/git/sseely/graphviz-carried-1613/build/cmd/dot/dot -Tplain <source>
// @see https://gitlab.com/graphviz/graphviz/-/issues/2876
// @see lib/common/output.c:write_plain
import { describe, expect, it } from 'vitest';
import { expectQuietConsole } from '../../test/helpers/native-pin.js';
import { renderStderr, type StderrRun } from '../../test/helpers/stderr.js';

/** `test_2876`'s source, verbatim. */
const SRC = `digraph { ab [label="\\Nx"]; ab -> cd [label="\\Ty"]; }`;

const NATIVE_PLAIN = `graph 1 0.75 1.7333
node ab 0.375 1.4833 0.75 0.5 abx solid ellipse black lightgrey
node cd 0.375 0.25 0.75 0.5 cd solid ellipse black lightgrey
edge ab cd 4 0.375 1.2313 0.375 1.0689 0.375 0.84989 0.375 0.66136 aby 0.51537 0.86667 solid black
stop
`;

/** A plain `node` line's label field: `node name x y width height label …`. */
const PLAIN_NODE_LABEL_FIELD = 6;
/**
 * The label field of a plain `edge` line with 4 control points:
 * `edge tail head n x1 y1 … x4 y4 label …`.
 */
const PLAIN_EDGE_LABEL_FIELD = 12;

let plainRun: StderrRun | null = null;

/** The port's plain render of {@link SRC}, rendered once for the file. */
function plain(): StderrRun {
  plainRun ??= renderStderr(SRC, 'dot', 'plain');
  return plainRun;
}

expectQuietConsole();

describe('upstream test_2876: -Tplain with \\N and \\T labels', () => {
  it('writes the plain carried native writes', () => {
    const r = plain();
    expect(r.error).toBeNull();
    expect(r.stderr).toBe('');
    expect(r.stdout).toBe(NATIVE_PLAIN);
  });

  it('prints the expanded labels abx and aby, as upstream checks', () => {
    const lines = plain().stdout.split('\n');
    const field = (prefix: string, at: number): string | undefined =>
      lines.find((l) => l.startsWith(prefix))?.split(' ')[at];
    expect(field('node ab ', PLAIN_NODE_LABEL_FIELD)).toBe('abx');
    expect(field('edge ', PLAIN_EDGE_LABEL_FIELD)).toBe('aby');
  });
});
