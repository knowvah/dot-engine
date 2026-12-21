// SPDX-License-Identifier: EPL-2.0
//
// Upstream issue 2879, `test_2879` (tests/test_regression.py:7477, graphviz
// 16.1.3): fdp with a fixed seed (`start=42`) laid out `tests/2879.dot`
// differently from run to run. deriveGraph and genPorts ordered derived edges
// by node address; 16.1.3 (eb0eda57c) orders them by `ND_id`. Upstream renders
// `-Tjson` 31 times and checks every run parses to the same document.
//
// This is a pin, not a red test. The port numbers derived nodes in creation
// order and has no addresses to order by, so it was deterministic before
// 16.1.3. #362 pinned the node positions (`fdp-head-parity.test.ts`); this
// file pins upstream's own check: repeated json renders are identical, and
// they equal native's by `compareJson` at the 0.01 the walks use. No single
// guard decides it (#357 T3).
//
// The fixture is native carried 16.1.3's stdout (three runs, one md5); stderr
// is empty. With the names test/corpus/oracle-paths.mjs exports:
//   GVBINDIR=<ORACLE_GVBINDIR_ALL> <ORACLE_DOT_BIN> -Kfdp -Tjson \
//     <ORACLE_CORPUS_ROOT>/2879.dot
// (`/tmp/ghl1613-carried-all` and the carried 16.1.3 build at the time). The
// plugin dir under /tmp does not survive a reboot: regenerate it first with
//   GRAPHVIZ_BUILD=<ORACLE_GRAPHVIZ_BUILD> \
//     sh test/corpus/gen-headless-gvbindir.sh all <ORACLE_GVBINDIR_ALL>
// @see https://gitlab.com/graphviz/graphviz/-/issues/2879
// @see lib/fdpgen/layout.c:fdp_layout
// @see lib/fdpgen/layout.c:deriveGraph
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ORACLE_CORPUS_ROOT } from '../../../test/corpus/oracle-paths.mjs';
import { compareJson, JSON_TOLERANCE } from '../../../test/golden/compare-json.js';
import { expectQuietConsole } from '../../../test/helpers/native-pin.js';
import { renderStderr } from '../../../test/helpers/stderr.js';

/** `tests/2879.dot` (graphviz 16.1.3), verbatim. */
const SRC_2879 = `digraph target {
  start=42;
  subgraph cluster_a {
    label="Cluster A";
    a1; a2; a3;
    a1 -> a2; a2 -> a3;
  }
  subgraph cluster_b {
    label="Cluster B";
    b1; b2; b3;
    b1 -> b2; b2 -> b3;
  }
  subgraph cluster_c {
    label="Cluster C";
    c1; c2;
    c1 -> c2;
  }
  a1 -> b1; a2 -> b2; a3 -> b1; b3 -> a1;
  b1 -> c1; b2 -> c2; c1 -> a2; c2 -> a3;
  ext1 -> a1; ext1 -> b2; ext2 -> c1; ext2 -> ext1;
}`;

const NATIVE_JSON = readFileSync(
  new URL('./__fixtures__/2879.fdp.native-16.1.3.json', import.meta.url), 'utf8',
);

/** Upstream's count of repeated renders after the reference one. */
const REPEATS = 30;

/**
 * 31 fdp layouts take 2.8-5.2 s under CI coverage, over vitest's 5 s
 * default (failed on main at 8228eeff and on #424).
 */
const REPEAT_TIMEOUT_MS = 60_000;

/** The corpus file `SRC_2879` copies, in the oracle checkout. */
const CORPUS_2879 = join(ORACLE_CORPUS_ROOT, '2879.dot');

/** A json document's object names and edge count. */
function shape(json: string): { objects: string[]; edges: number } {
  const doc = JSON.parse(json) as { objects: { name: string }[]; edges: unknown[] };
  return { objects: doc.objects.map((o) => o.name), edges: doc.edges.length };
}

expectQuietConsole();

function renderJson(): string {
  const r = renderStderr(SRC_2879, 'fdp', 'json');
  expect(r.error).toBeNull();
  expect(r.stderr).toBe('');
  return r.stdout;
}

let referenceJson: string | null = null;

/** The first render, shared by the tests below so neither lays out twice. */
function reference(): string {
  referenceJson ??= renderJson();
  return referenceJson;
}

describe('upstream test_2879: fdp with a fixed seed is deterministic', () => {
  it(`gives the same json on ${REPEATS} more renders`, () => {
    const first = reference();
    const runs = Array.from({ length: REPEATS }, renderJson);
    expect(runs.filter((out) => out !== first)).toEqual([]);
    // the runs are a layout, not the same empty or broken text each time:
    // native's 13 objects (3 clusters, 10 nodes) and 17 edges
    expect(shape(first)).toEqual(shape(NATIVE_JSON));
  }, REPEAT_TIMEOUT_MS);

  it('equals native carried 16.1.3 by compareJson', () => {
    const r = compareJson(reference(), NATIVE_JSON, JSON_TOLERANCE);
    expect(r.diffs).toEqual([]);
    expect(r.pass).toBe(true);
  });
});

describe.skipIf(!existsSync(CORPUS_2879))('SRC_2879 against the oracle checkout', () => {
  it('is tests/2879.dot verbatim, less its final newline', () => {
    expect(`${SRC_2879}\n`).toBe(readFileSync(CORPUS_2879, 'utf8'));
  });
});
