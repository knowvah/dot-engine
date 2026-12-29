// SPDX-License-Identifier: EPL-2.0
/**
 * `npm run docs:native`: draws the samples and the claims of the docs with the
 * oracle, native Graphviz. A sample should look the same there; a claim should be
 * true there, unless it describes a bug of dot-engine. Needs the oracle build.
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { SAMPLE_IMAGES } from '../../docs-site/.vitepress/sample-images.js';
import { setImageSizer } from '../../src/index.js';
import { ORACLE_DOT_BIN, ORACLE_GVBINDIR_ALL } from '../corpus/oracle-paths.mjs';
import { CLAIMS } from '../docs/claims/index.js';
import { compareSvg, ENGINE_TOLERANCE_CLASS } from '../golden/compare.js';
import { check } from '../helpers/docs-claims.js';
import { drawingsOf } from '../helpers/docs-drawings.js';
import { TOPIC_PAGES } from '../helpers/docs-pages.js';
import { by, drawHere, fullGraph, withoutGenerator, type Draw } from '../helpers/docs-render.js';

const TIMEOUT_MS = 20_000;
/** Formulas are an addition of dot-engine, and native Graphviz would need the files of the pictures. */
const NOT_IN_GRAPHVIZ = /labelformat|<MATH|\.svg"/;
/** Drawings that differ, as the text of the page says. */
const KNOWN: ReadonlySet<string> = new Set([
  'images/epsf-1.svg', // #491
  'not-supported/charset-1.svg', // charset=latin1 changes the letters
  'sfdp/rotation-1.svg', // small differences in the numbers turn the drawing
]);

/** Draws with native Graphviz, in an empty directory: `dot` may write files. */
const drawNative = (cwd: string): Draw => (graph) => {
  const { dot, engine, format } = fullGraph(graph);
  // nop is `neato -n` there, and nop2 is `neato -n2`.
  const layout = { nop: ['-Kneato', '-n'], nop1: ['-Kneato', '-n'], nop2: ['-Kneato', '-n2'] }[engine];
  const run = spawnSync(ORACLE_DOT_BIN, [...(layout ?? [`-K${engine}`]), `-T${format}`], {
    cwd, input: dot, encoding: 'utf8', timeout: TIMEOUT_MS,
    env: { ...process.env, GVBINDIR: ORACLE_GVBINDIR_ALL },
  });
  if (run.error) throw run.error;
  const failed = run.status !== 0 && run.stdout === '';
  return { text: withoutGenerator(run.stdout), messages: run.stderr, failed };
};

function* sampleProblems(draw: Draw): Generator<string> {
  for (const [page, md] of TOPIC_PAGES) {
    for (const { file, sample } of drawingsOf(page, md)) {
      if (NOT_IN_GRAPHVIZ.test(sample.source) || KNOWN.has(file)) continue;
      const graph = by(sample.engine, sample.source);
      const [there, here] = [draw(graph), drawHere(graph)];
      const tolerance = ENGINE_TOLERANCE_CLASS[sample.engine] ?? 'deterministic';
      const same = !there.failed && !here.failed && compareSvg(here.text, there.text, tolerance).pass;
      if (!same) yield `${page}.md:${sample.line}: the drawing is another one in Graphviz`;
    }
  }
}

function* claimProblems(draw: Draw): Generator<string> {
  for (const [page, claims] of Object.entries(CLAIMS)) {
    for (const claim of claims.filter(({ onlyHere }) => !onlyHere)) {
      const why = check(claim, draw);
      const onlyABugHere = claim.issue !== undefined && !claim.inGraphvizToo;
      if (!onlyABugHere && why !== null) yield `${page}: "${claim.says}": not so in Graphviz: ${why}`;
      if (onlyABugHere && why === null) yield `${page}: "${claim.says}": so in Graphviz too (#${claim.issue})`;
    }
  }
}

function main(): void {
  setImageSizer((src) => SAMPLE_IMAGES[src] ?? null);
  const cwd = mkdtempSync(join(tmpdir(), 'docs-native-'));
  try {
    const draw = drawNative(cwd);
    const problems = [...sampleProblems(draw), ...claimProblems(draw)];
    console.log(problems.length === 0 ? 'Graphviz agrees with the docs.' : problems.join('\n'));
  } finally {
    rmSync(cwd, { recursive: true });
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
