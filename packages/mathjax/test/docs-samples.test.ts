// SPDX-License-Identifier: EPL-2.0
/** Draws the formulas in the samples of the docs, as docs-site does. */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { setMathRenderer } from '../../../src/index.js';
import { readTopicPage } from '../../../test/helpers/docs-samples.js';
import { renderStderr } from '../../../test/helpers/stderr.js';
import { createMathRenderer } from '../src/index.js';

const DOCS = fileURLToPath(new URL('../../../docs-site/docs/', import.meta.url));
const FORMULAS = readdirSync(DOCS).sort().flatMap((file) =>
  readTopicPage(readFileSync(DOCS + file, 'utf8')).samples
    .filter(({ source }) => /labelformat=latex|<MATH>/.test(source))
    .map(({ line, source, engine }) => ({ place: `${file}:${line}`, source, engine })));

describe('the formulas in the docs', () => {
  beforeAll(() => { setMathRenderer(createMathRenderer()); });
  afterAll(() => { setMathRenderer(null); });

  it('are found', () => {
    expect(FORMULAS.length).toBeGreaterThan(0);
  });

  it.each(FORMULAS)('$place is drawn', ({ source, engine }) => {
    const { stdout, stderr, error } = renderStderr(source, engine, 'svg');
    expect(error).toBeNull();
    expect(stderr).toBe('');
    expect(stdout).toContain('<g transform="scale(');
  });
});
