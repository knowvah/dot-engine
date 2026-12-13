// SPDX-License-Identifier: EPL-2.0
/**
 * Issues #216 and #269 (#318 T3): shapes.c's port, record and size
 * diagnostics, at C's sites with C's text; and that #225's probe no longer
 * reaches cluster.c's rankset warning.
 *
 * Provenance: each `PROBES` name is a probe of
 * `plans/issue-318-diagnostics-audit/harness/probes/`, read with its native
 * stderr (`harness/native/*.err`, the carried 16.1.2 oracle
 * `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot -Tdot`,
 * `GVBINDIR=/tmp/ghl1612-carried`) by `probe318`. `dot-s2117-too-small-named`
 * pins the root graph's name in the size warning.
 * `SRC_2765` is upstream `tests/2765.dot` whole; `NATIVE_2765` is the
 * `unrecognized` lines of its native stderr, the same under dot, neato,
 * osage, circo and twopi (captured 2026-12-10). `dot-c269-bad-record` is a
 * layout error natively (exit 1, no stdout; #299): only stderr is compared.
 *
 * @see lib/common/shapes.c:unrecognized
 * @see lib/common/shapes.c:poly_port
 * @see lib/common/shapes.c:record_port
 * @see lib/common/shapes.c:record_init
 * @see lib/common/shapes.c:poly_init
 * @see lib/dotgen/rank.c:collapse_sets
 */
import { describe, expect, it } from 'vitest';
import { probe318, renderStderr } from '../../test/helpers/stderr.js';
import type { EngineName } from '../gvc/context.js';

/** Probes of the #318 harness, read with `probe318`. */
const PROBES: readonly string[] = [
  'dot-c216-headport',
  'dot-c216-port-unrec',
  'dot-c216-record-port0',
  'dot-s2894-html-compass',
  'dot-s3747-record-compass',
  'dot-s2117-too-small',
  'dot-s2117-too-small-named',
  'dot-c269-bad-record',
];

const SRC_2765 =
  'digraph{concentrate=true;node[shape=record]{0[0=""]}[0=""][0=""]{0[0=""]}subgraph cluster{0[]Ho0er0tra0eTo0top[label="|<Target>"]}Ho0erTo0light[]Ho0er0tra0eTo0top:0->Ho0er0est:0Ho0er0tra0eTo0top:Target->Ho0er0est:0Ho0er0tra0eTo0top:0->Ho0erTo0light:0Ho0er0tra0eTo0top:Target->Ho0er0est:0Ho0erTo0light->Ho0er0est}';
const NATIVE_2765 = [
  'Warning: node Ho0er0tra0eTo0top, port 0 unrecognized',
  'Warning: node Ho0erTo0light, port 0 unrecognized',
  'Warning: node Ho0er0tra0eTo0top, port 0 unrecognized',
  'Warning: node Ho0er0est, port 0 unrecognized',
  'Warning: node Ho0er0est, port 0 unrecognized',
  'Warning: node Ho0er0est, port 0 unrecognized',
];
const ENGINES_2765: readonly EngineName[] = ['dot', 'neato', 'osage', 'circo', 'twopi'];

describe('shapes.c diagnostics on the probes', () => {
  it.each(PROBES)('%s: stderr equals native', (name) => {
    const { src, native } = probe318(name);
    const run = renderStderr(src);
    expect(run.error).toBeNull();
    expect(run.stderr).toBe(native);
  });
});

describe('a node in a cluster and a later rank set (#225)', () => {
  // The warning's text is tested on markClusterNode, in cluster.test.ts: since
  // graphviz!5195 (#376) the node leaves the cluster before mark_clusters.
  it('dot-c225-anon-rankset prints nothing, as the carried 16.1.3 oracle', () => {
    const run = renderStderr(probe318('dot-c225-anon-rankset').src);
    expect(run.error).toBeNull();
    expect(run.stderr).toBe('');
  });
});

describe('port warnings follow C\'s edge init order (agfstnode, agfstout)', () => {
  it.each(ENGINES_2765)('2765 under %s: the six port lines equal native, in order', (engine) => {
    const run = renderStderr(SRC_2765, engine);
    const lines = run.stderr.split('\n').filter((l) => l.includes('unrecognized'));
    expect(lines).toEqual(NATIVE_2765);
  });
});
