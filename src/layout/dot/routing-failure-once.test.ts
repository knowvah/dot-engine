// SPDX-License-Identifier: EPL-2.0

/**
 * A routesplines failure consumes the edge: C's dot_splines_ calls
 * make_regular_edge (or make_flat_edge) exactly once per edge group and never
 * revisits it, so each failing group/chain reports `in routesplines,
 * Pshortestpath failed` once and leaves its edges with no spline. The cases: a
 * parallel group whose shared base was lost, a multi-rank forward chain, a
 * multi-rank back chain (makefwdedge view), a labeled flat edge whose
 * make_flat_labeled_edge route is degenerate (pn == 0), and an adjacent-rank
 * record-port edge routed by the side-port router.
 *
 * Expected counts and lost-edge sets are native stderr (`dot -Tsvg`) for the
 * same inputs. The first three cases are graphviz 16.1.0 values
 * (GVBINDIR=/tmp/ghl). The labeled flat edge case is the carried 16.1.2
 * oracle's (GVBINDIR=/tmp/ghl1612-carried), captured 2026-11-26 (#278): its
 * fixture is re-reduced from tests/2796.dot under predicate (a) of
 * plans/issue-323-routespl-audit/decisions.md AD-7 (native and port each
 * report one failure and the same single lost edge, native prints no
 * `trouble in init_rank`, and the port loses the edge at makeFlatLabeledEdge's
 * pn == 0 return); native stderr is
 * plans/issue-323-routespl-audit/harness/native/c278-reduced-1612.err. The
 * side-port case is the carried 16.1.3 oracle's
 * (GVBINDIR=/tmp/ghl1613-carried), captured 2026-12-24 (#450): its record ports
 * are on the node's sides, and its routing polygon does not triangulate. That
 * oracle gives the same counts and lost edges for all five.
 *
 * @see lib/dotgen/dotsplines.c:dot_splines_ (one make_regular_edge per group)
 * @see lib/dotgen/dotsplines.c:make_regular_edge (pn == 0 return)
 * @see lib/dotgen/dotsplines.c:make_flat_labeled_edge (pn == 0 return)
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderSvg } from '../../index.js';

const ROUTING_FAILURE = 'in routesplines, Pshortestpath failed';
const LOST_EDGE = /^Error: lost (.+) edge$/;

interface Case {
  name: string;
  dot: string;
  failures: number;
  lost: string[];
  /** Native's pathplan lines, without their file and line prefix. */
  pathplan?: string[];
}

const CASES: Case[] = [
  {
    name: 'lost parallel group base (multi-rank group)',
    dot: 'digraph g {\na [height=1.416667];\na -> m -> b;\na -> b [sametail=t];\na -> b [sametail=t];\n}\n',
    failures: 1,
    lost: ['a b', 'a b'],
  },
  {
    name: 'lost multi-rank forward chain',
    dot: 'digraph g {\na [height=1.416667];\na -> m -> b;\na -> b [sametail=t];\na -> m [sametail=t];\n}\n',
    failures: 2,
    lost: ['a b', 'a m', 'a m'],
  },
  {
    name: 'lost multi-rank back chain',
    dot: 'digraph g {\na [height=1.416667];\na -> m -> b;\nb -> a [samehead=t];\nm -> a [samehead=t];\n}\n',
    failures: 2,
    lost: ['a m', 'b a', 'm a'],
  },
  {
    name: 'lost labeled flat edge (make_flat_labeled_edge pn == 0)',
    dot: readFileSync(
      join(process.cwd(), 'src/layout/dot/__fixtures__/2796-flat-labeled-lost.dot'),
      'utf8',
    ),
    failures: 1,
    lost: ['18 25'],
  },
  {
    name: 'lost side-port edges (routeFaithfulSidePort)',
    dot: 'digraph g {\nb [shape=record, label="<f0> x|<f1> y"];\na [height=1.416667];\n'
      + 'a -> b:f0 [sametail=t];\na -> b:f1 [sametail=t];\n}\n',
    failures: 2,
    lost: ['a b', 'a b'],
    pathplan: [
      'triangulation failed', 'destination point not in any triangle',
      'triangulation failed', 'destination point not in any triangle',
    ],
  },
];

afterEach(() => {
  vi.restoreAllMocks();
});

/** Render, and return what the port reports on each console channel. */
function renderQuietly(dot: string): { svg: string; errors: string[]; pathplan: string[] } {
  const errors: string[] = [];
  const pathplan: string[] = [];
  vi.spyOn(console, 'error').mockImplementation((m) => void errors.push(String(m)));
  vi.spyOn(console, 'warn').mockImplementation((m) => void pathplan.push(String(m)));
  return { svg: renderSvg(dot, 'dot'), errors, pathplan };
}

describe('dot_splines_: a failed edge is routed (and reported) once', () => {
  for (const c of CASES) {
    it(c.name, () => {
      const { errors: lines, pathplan } = renderQuietly(c.dot);
      const failures = lines.filter((l) => l.endsWith(ROUTING_FAILURE)).length;
      const lost = lines.flatMap((l) => {
        const m = LOST_EDGE.exec(l);
        return m?.[1] === undefined ? [] : [m[1]];
      });
      expect(failures).toBe(c.failures);
      expect(lost.sort()).toEqual(c.lost);
      if (c.pathplan !== undefined) expect(pathplan).toEqual(c.pathplan);
    });
  }
});

describe('dot_splines_: a side-port edge whose end point is outside by rounding', () => {
  // Carried 16.1.3 oracle, `dot -Tsvg`: exit 0, nothing on stderr.
  it.each([
    ['structs-sideport.dot', [
      'M71.71,-111.4C71.71,-81.75 31.04,-88.08 20.55,-67.7',
      'M120.38,-111.4C120.38,-99.41 139.15,-75.78 154.47,-58.5',
    ]],
    ['infosrc-record.dot', [
      'M70.71,-111.4C70.71,-82.15 31.15,-87.86 20.64,-67.9',
      'M121.13,-111.4C121.13,-99.54 139.43,-76.09 154.49,-58.82',
    ]],
  ])('is routed, as native does since graphviz!5265 (%s)', (file, expected) => {
    const dot = readFileSync(join(process.cwd(), 'src/layout/dot/__fixtures__', file), 'utf8');
    const { svg, errors, pathplan } = renderQuietly(dot);
    expect([...svg.matchAll(/<path [^>]*d="([^"]+)"/g)].map((m) => m[1])).toEqual(expected);
    expect(errors).toEqual([]);
    expect(pathplan).toEqual([]);
  });
});
