// SPDX-License-Identifier: EPL-2.0
/**
 * The approved drawings of the samples in the docs, `test/docs/approved/`: what
 * each sample looked like when somebody last read the text beside it.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compareSvg, ENGINE_TOLERANCE_CLASS } from '../golden/compare.js';
import { by, drawHere, type Drawn } from './docs-render.js';
import type { Sample } from './docs-samples.js';
import { readTopicPage } from './docs-samples.js';
import { ROOT } from './feature-sources.js';

export const APPROVED = join(ROOT, 'test/docs/approved');

export interface Drawing {
  /** `<page>/<anchor of the heading>-<number>.svg` */
  file: string;
  page: string;
  sample: Sample;
}

export type DrawingState = 'same' | 'new' | 'edited' | 'changed';

/** The samples of a page, and the file of each. They are counted under each heading. */
export function drawingsOf(page: string, md: string): Drawing[] {
  const counts = new Map<string, number>();
  return readTopicPage(md).samples.map((sample) => {
    const heading = sample.heading ?? 'page';
    const count = (counts.get(heading) ?? 0) + 1;
    counts.set(heading, count);
    return { file: `${page}/${heading}-${count}.svg`, page, sample };
  });
}

/** Names the text that a drawing was made from. */
const stamp = ({ engine, source }: Sample): string =>
  `<!-- sample ${createHash('sha256').update(`${engine}\n${source}`).digest('hex').slice(0, 16)} -->\n`;

/** With the pictures in it, so that the file shows them wherever it is opened. */
const drawSample = ({ engine, source }: Sample): Drawn =>
  drawHere(by(engine, source), { inlineImages: true });

/** What the file of a sample holds: the drawing, and the hash of the text it was made from. */
export const approvedText = (sample: Sample): string => drawSample(sample).text + stamp(sample);

/** Why nobody can approve the drawing: it does not show what a reader sees. Else null. */
export function flawOf(sample: Sample): string | null {
  const { failed, messages, text } = drawSample(sample);
  if (failed || /\bError: /.test(messages)) return `is drawn with an error: ${messages.trim()}`;
  const link = /<image [^>]*href="(?!data:)([^"]*)"/.exec(text)?.[1];
  return link === undefined ? null
    : `has a picture that is not in the file: ${link}. Add it to docs-site/.vitepress/sample-images.ts`;
}

/** Compares the drawing with the approved one, `null` when there is none. */
export function stateOf(sample: Sample, approved: string | null, now = approvedText(sample)): DrawingState {
  if (approved === null) return 'new';
  if (!approved.endsWith(stamp(sample))) return 'edited';
  const tolerance = ENGINE_TOLERANCE_CLASS[sample.engine] ?? 'deterministic';
  return compareSvg(now, approved, tolerance).pass ? 'same' : 'changed';
}

export function readApproved(file: string): string | null {
  const path = join(APPROVED, file);
  return existsSync(path) ? readFileSync(path, 'utf8') : null;
}

/** Files of samples that are no longer there. */
export function unusedDrawings(drawings: readonly Drawing[]): string[] {
  if (!existsSync(APPROVED)) return [];
  const used = new Set(drawings.map(({ file }) => file));
  return readdirSync(APPROVED, { recursive: true }).map((path) => String(path).replaceAll('\\', '/'))
    .filter((path) => path.endsWith('.svg') && !used.has(path)).sort();
}

const REASONS: Readonly<Record<Exclude<DrawingState, 'same'>, string>> = {
  new: 'has no approved drawing yet.',
  edited: 'was edited.',
  changed: 'is drawn differently now, although its text is the same.',
};

export const flawMessage = ({ page, sample }: Drawing, flaw: string): string =>
  `docs-site/docs/${page}.md:${sample.line}: this sample ${flaw}`;

export function drawingMessage({ page, sample }: Drawing, state: Exclude<DrawingState, 'same'>): string {
  return [
    `docs-site/docs/${page}.md:${sample.line}: this sample ${REASONS[state]}`,
    ...(state === 'changed' ? ['If the change in the code was not meant, it is a bug. If it was:'] : []),
    'Run `npm run docs:review`, look at the drawing, and read the text beside it.',
    'Correct the text if it does not fit. Then run `npm run docs:accept`.',
  ].join('\n');
}
