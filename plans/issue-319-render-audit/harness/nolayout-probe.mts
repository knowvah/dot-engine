// SPDX-License-Identifier: EPL-2.0
// Issue #319 T5-f: renderWithContext on a graph that has no layout. C's
// gvRender prints "Layout was not done" and returns -1 (gvc.c:99); this
// prints what the port does, for svg and for an unregistered format.
// usage: npx tsx plans/issue-319-render-audit/harness/nolayout-probe.mts
import { parse, renderWithContext } from '../../../src/index.js';
import { createDefaultContext } from '../../../src/gvc/default-context.js';

const ctx = createDefaultContext();
for (const f of ['svg', 'bogus']) {
  try {
    const out = String(renderWithContext(ctx, parse('digraph { a -> b }'), f));
    console.log(f, 'OUT', out.slice(0, 200));
  } catch (e) {
    const err = e instanceof Error ? e : new Error(String(e));
    console.log(f, 'THREW', err.name, err.message.slice(0, 160));
  }
}
