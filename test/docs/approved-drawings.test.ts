// SPDX-License-Identifier: EPL-2.0
/**
 * The drawings of the samples in the docs are the approved ones. When one
 * changes, the text beside it may be wrong: see docs-site/.vitepress/README.md.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { setImageSizer } from '../../src/index.js';
import {
  approvedText, drawingMessage, drawingsOf, flawMessage, flawOf, readApproved, stateOf,
  unusedDrawings,
} from '../helpers/docs-drawings.js';
import { TOPIC_PAGES } from '../helpers/docs-pages.js';
import { installSampleAssets, removeSampleAssets } from '../helpers/docs-sample-assets.js';
import { reviewHtml, sectionAt } from '../tools/docs-review.js';

const PAGE = [
  '# Lines', '```dot sample', 'graph { a }', '```',
  '## bold {#bold}', 'Thick lines.', '```dot sample', 'graph { a [style=bold] }', '```',
  '```dot sample engine=neato', 'graph { b }', '```', '## thin {#thin}', 'Thin lines.',
].join('\n');

beforeAll(installSampleAssets);
afterAll(removeSampleAssets);

describe('the check of a drawing', () => {
  const drawings = drawingsOf('lines', PAGE);
  const sample = drawings[1]!.sample;

  it('names a file for each sample, by its heading', () => {
    expect(drawings.map(({ file }) => file))
      .toEqual(['lines/page-1.svg', 'lines/bold-1.svg', 'lines/bold-2.svg']);
  });

  it('tells a changed drawing from an edited sample', () => {
    const approved = approvedText(sample);
    expect(stateOf(sample, approved)).toBe('same');
    expect(stateOf(sample, null)).toBe('new');
    expect(stateOf(sample, approved.replace('stroke-width="2"', 'stroke-width="3"'))).toBe('changed');
    expect(stateOf(sample, approved.replaceAll('ry="18"', 'ry="18.5"'))).toBe('changed');
    expect(stateOf(sample, approved.replaceAll('ry="18"', 'ry="18.004"'))).toBe('same');
    expect(stateOf({ ...sample, source: 'graph { a [style=bold]; }' }, approved)).toBe('edited');
    expect(stateOf({ ...sample, engine: 'neato' }, approved)).toBe('edited');
  });

  it('finds a drawing that nobody can approve', async () => {
    const flaw = (source: string): string | null => flawOf({ ...sample, source });
    expect(flaw('graph { a [image="/img/key.svg"] }')).toBeNull();
    expect(flaw('graph { a [labelformat=latex, label="x^2"] }')).toBeNull();
    expect(flaw('graph { a [labelformat=latex, label="\\\\frac{"] }')).toMatch(/^is drawn with an error: Error: /);
    expect(flaw('graph { a -> }')).toMatch(/^is drawn with an error: /);
    removeSampleAssets();
    setImageSizer(() => ({ w: 9, h: 9 }));
    try {
      expect(flaw('graph { a [image="/x.svg"] }')).toMatch(/^has a picture that is not in the file: \/x\.svg\./);
      expect(flaw('graph { a [labelformat=latex, label="x^2"] }')).toContain('no math renderer');
    } finally {
      await installSampleAssets();
    }
  });

  it('says what to do', () => {
    expect(drawingMessage(drawings[1]!, 'changed').split('\n').slice(0, 2)).toEqual([
      'docs-site/docs/lines.md:7: this sample is drawn differently now, although its text is the same.',
      'If the change in the code was not meant, it is a bug. If it was:',
    ]);
    expect(drawingMessage(drawings[1]!, 'edited')).toMatch(/^docs-site\/docs\/lines\.md:7: this sample was edited\.\nRun/);
  });

  it('shows both drawings with the text of the entry', () => {
    expect(sectionAt(PAGE, 7)).toBe(PAGE.split('\n').slice(4, 12).join('\n'));
    const change = {
      drawing: drawings[1]!, state: 'changed' as const, before: '<svg>1</svg>', after: '<svg>2</svg>',
    };
    const html = reviewHtml([change], new Map([['lines', PAGE]]));
    expect([...html.matchAll(/base64,([\w+/=]+)/g)].map((m) => Buffer.from(m[1]!, 'base64').toString()))
      .toEqual(['<svg>1</svg>', '<svg>2</svg>']);
    expect(html).toContain('<h2>lines.md, line 7: changed</h2>');
    expect(html).toContain('Thick lines.');
    expect(html).not.toContain('Thin lines.');
  });
});

describe.each([...TOPIC_PAGES])('the samples of %s', (page, md) => {
  it('are drawn as when they were approved', () => {
    const messages = drawingsOf(page, md).flatMap((drawing) => {
      const state = stateOf(drawing.sample, readApproved(drawing.file));
      return state === 'same' ? [] : [drawingMessage(drawing, state)];
    });
    expect(messages).toEqual([]);
  });

  it('show what a reader sees', () => {
    const flaws = drawingsOf(page, md).flatMap((drawing) => {
      const flaw = flawOf(drawing.sample);
      return flaw === null ? [] : [flawMessage(drawing, flaw)];
    });
    expect(flaws).toEqual([]);
  });
});

it('no approved drawing is left without a sample', () => {
  // `npm run docs:accept` removes them.
  expect(unusedDrawings([...TOPIC_PAGES].flatMap(([page, md]) => drawingsOf(page, md)))).toEqual([]);
});
