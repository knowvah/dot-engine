// SPDX-License-Identifier: EPL-2.0
//
// Issue #319, checklist 1: init_xdot's warning names the graph with
// agnameof(g), `%1` for an anonymous root. Expected text is the carried
// 16.1.2 oracle's stderr.

import { afterEach, describe, expect, it } from 'vitest';
import { renderFormat } from '../../test/helpers/render-format.js';
import { agseterrf } from '../common/agerr.js';
import { parse } from '../parser/index.js';

function stderrOf(src: string): string {
  const got: string[] = [];
  agseterrf((m) => { got.push(m); return 0; });
  renderFormat(parse(src), 'svg');
  return got.join('');
}

afterEach(() => { agseterrf(null); });

describe('init_xdot warning name', () => {
  it('an anonymous root is %1', () => {
    expect(stderrOf('digraph { _background="c 7 #ff0000"; a }')).toBe(
      'Warning: Could not parse "_background" attribute in graph %1\n  "c 7 #ff0000"\n');
  });

  it('a named root is its name', () => {
    expect(stderrOf('digraph G { _background="c 7 #ff0000"; a }')).toBe(
      'Warning: Could not parse "_background" attribute in graph G\n  "c 7 #ff0000"\n');
  });

  it('a valid _background warns nothing', () => {
    expect(stderrOf('digraph G { _background="c 7 -#ff0000- P 3 0 0 10 0 10 10"; a }')).toBe('');
  });

  it('the _draw_ fallback keeps the "_background" text, as C does', () => {
    const want = 'Warning: Could not parse "_background" attribute in graph G\n  "c 7 #ff0000"\n';
    expect(stderrOf('digraph G { _draw_="c 7 #ff0000"; a }')).toBe(want);
    expect(stderrOf('digraph G { _background=""; _draw_="c 7 #ff0000"; a }')).toBe(want);
  });
});
