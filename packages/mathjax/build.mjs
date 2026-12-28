// SPDX-License-Identifier: EPL-2.0
// Bundles the plugin with MathJax and one font into dist/index.js.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = dirname(fileURLToPath(import.meta.url));

/**
 * MathJax's SVG output imports its default font, which this package does not use and which
 * would add 1 MB. The font it does use takes its place.
 */
const withoutDefaultFont = {
  name: 'without-default-font',
  setup(b) {
    b.onResolve({ filter: /\/DefaultFont\.js$/ }, () => ({ path: join(here, 'default-font.mjs') }));
  },
};

await build({
  entryPoints: [join(here, 'src/index.ts')],
  outfile: join(here, 'dist/index.js'),
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  minify: true,
  plugins: [withoutDefaultFont],
});
