// SPDX-License-Identifier: EPL-2.0
/**
 * postproc.c:addXLabels' `no position for edge with …` warnings (#318, #243)
 * for the tail-label and xlabel branches, and C's charset warning
 * (input.c:findCharset), pinned to the carried 16.1.2 oracle's stderr. The
 * label and head-label branches are pinned by
 * `src/layout/neato/spline-fallback-warning.test.ts`.
 */
import { describe, expect, it } from 'vitest';
import { renderStderr } from '../../test/helpers/stderr.js';

describe('postproc.c:addXLabels edges with no spline', () => {
  it.each(['dot', 'neato'] as const)('tail label (%s)', (engine) => {
    const run = renderStderr('digraph { splines=none; a [xlabel=nx]; a -> b [taillabel=tl]; }', engine);
    expect(run.stderr).toBe('Warning: no position for edge with tail label tl\n');
  });

  it.each(['dot', 'neato'] as const)('xlabel (%s)', (engine) => {
    const run = renderStderr('digraph { splines=none; a [xlabel=nx]; a -> b [xlabel=ex]; }', engine);
    expect(run.stderr).toBe('Warning: no position for edge with xlabel ex\n');
  });

  it('is silent when no label of any kind needs placing', () => {
    expect(renderStderr('digraph { splines=none; a -> b [taillabel=tl]; }').stderr).toBe('');
  });
});

describe('input.c:findCharset', () => {
  it('warns for an unknown charset and assumes utf-8', () => {
    const run = renderStderr('graph { charset=klingon; a }');
    expect(run.stderr).toBe('Warning: Unsupported charset "klingon" - assuming utf-8\n');
  });
});
