// SPDX-License-Identifier: EPL-2.0
/**
 * What the samples of the docs need beside the engine, as the site has it: the
 * size and the content of the pictures, and MathJax for the formulas.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SAMPLE_IMAGES } from '../../docs-site/.vitepress/sample-images.js';
import {
  setImageResolver, setImageSizer, setMathRenderer, type MathRenderer,
} from '../../src/index.js';
import { ROOT } from './feature-sources.js';

/** Not in an `import`: the types of MathJax do not compile in this project. */
const MATHJAX_PLUGIN: string = '../../packages/mathjax/src/index.js';

export async function installSampleAssets(): Promise<void> {
  const { createMathRenderer } =
    await import(/* @vite-ignore */ MATHJAX_PLUGIN) as { createMathRenderer(): MathRenderer };
  setMathRenderer(createMathRenderer());
  setImageSizer((src) => SAMPLE_IMAGES[src] ?? null);
  setImageResolver((src) => (src in SAMPLE_IMAGES
    ? { bytes: readFileSync(join(ROOT, 'docs-site/public', src)), mime: 'image/svg+xml' }
    : null));
}

export function removeSampleAssets(): void {
  setMathRenderer(null);
  setImageSizer(null);
  setImageResolver(null);
}
