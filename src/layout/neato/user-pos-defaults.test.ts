// SPDX-License-Identifier: EPL-2.0
/**
 * neatoinit.c:user_pos reads `pos` and `pin` with agxget, so a `node [...]`
 * default applies to every node created after it. Each expected `-Tdot` is
 * the carried 16.1.2 oracle's (`dot -Kneato -Tdot`) on the same input.
 */
import { describe, expect, it } from 'vitest';
import { renderStderr } from '../../../test/helpers/stderr.js';

/** Node and edge `pos` values of a `-Tdot` output, in order. */
const positions = (dot: string): string[] => [...dot.matchAll(/\bpos="([^"]*)"/g)].map((m) => m[1]!);

describe('neatoinit.c:user_pos with node defaults', () => {
  it('node [pin=true] pins every node that has a pos', () => {
    const run = renderStderr('graph{node[pin=true]; a[pos="1,1"]; b[pos="3,1"]; c; a--b; b--c}', 'neato');
    expect(positions(run.stdout)).toEqual([
      '27,66.948', '171,66.948', '32.977,18',
      '54.424,66.948 80.047,66.948 118.09,66.948 143.68,66.948',
      '146.96,58.422 121.78,49.492 82.455,35.547 57.206,26.593',
    ]);
  });

  it('node [pos=...] gives every node that start position', () => {
    const run = renderStderr('graph{node[pos="1,1"]; a; b; a--b}', 'neato');
    expect(positions(run.stdout)).toEqual(['1,1', '27,18', '27,18', '27,18 27,18 27,18 27,18']);
  });

  it('node [pos="x,y!"] pins the nodes without a pos of their own', () => {
    const run = renderStderr('graph{node[pos="1,1!"]; a; b[pos="2,2"]; a--b}', 'neato');
    expect(positions(run.stdout)).toEqual([
      '1,1!', '27,18', '88.456,79.456', '42.191,33.191 51.717,42.717 63.947,54.947 73.439,64.439',
    ]);
  });
});
