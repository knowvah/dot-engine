// SPDX-License-Identifier: EPL-2.0
/**
 * `npm run docs:review`: shows the samples in the docs whose drawing is not the
 * approved one, old and new side by side with the text that explains them.
 * `npm run docs:accept`: keeps the new drawings. Both take names of pages.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  APPROVED, approvedText, drawingsOf, flawMessage, flawOf, readApproved, stateOf, unusedDrawings,
  type Drawing, type DrawingState,
} from '../helpers/docs-drawings.js';
import { TOPIC_PAGES } from '../helpers/docs-pages.js';
import { installSampleAssets } from '../helpers/docs-sample-assets.js';
import { ROOT } from '../helpers/feature-sources.js';

/** `build/` is not in git. */
const REPORT = join(ROOT, 'build/docs-review.html');

export interface Change {
  drawing: Drawing;
  state: DrawingState;
  before: string | null;
  after: string;
}

const escapeHtml = (text: string): string =>
  text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** As an `<img>`, so that the ids of the drawings do not mix. */
const picture = (svg: string | null): string => (svg === null
  ? '<p>none</p>'
  : `<img alt="" src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}">`);

/** The part of the page around a line, from one heading to the next. */
export function sectionAt(md: string, line: number): string {
  const lines = md.split('\n');
  const isHeading = (text: string): boolean => /^#{1,6} .*\{#[\w-]+\}\s*$/.test(text);
  const from = lines.slice(0, line).map(isHeading).lastIndexOf(true);
  const to = lines.findIndex((text, i) => i >= line && isHeading(text));
  return lines.slice(Math.max(from, 0), to < 0 ? lines.length : to).join('\n').trim();
}

function changeHtml({ drawing, state, before, after }: Change, md: string): string {
  const { page, sample } = drawing;
  return `<section><h2>${escapeHtml(page)}.md, line ${sample.line}: ${state}</h2><div>
<figure><figcaption>Approved</figcaption>${picture(before)}</figure>
<figure><figcaption>Now</figcaption>${picture(after)}</figure>
<pre>${escapeHtml(sectionAt(md, sample.line))}</pre></div></section>`;
}

export const reviewHtml = (changes: readonly Change[], pages: ReadonlyMap<string, string>): string =>
  `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Drawings in the docs</title>
<style>body{font:15px system-ui;margin:2em}div{display:grid;grid-template-columns:1fr 1fr 1fr;gap:1em}
figure{margin:0}img{max-width:100%;border:1px solid #ccc}pre{white-space:pre-wrap;margin:0}</style>
<h1>${changes.length} drawings to look at</h1>
${changes.map((change) => changeHtml(change, pages.get(change.drawing.page)!)).join('\n')}</html>\n`;

function findChanges(drawings: readonly Drawing[]): Change[] {
  return drawings.map((drawing) => {
    const before = readApproved(drawing.file);
    const after = approvedText(drawing.sample);
    return { drawing, before, after, state: stateOf(drawing.sample, before, after) };
  }).filter(({ state }) => state !== 'same');
}

function accept(changes: readonly Change[], unused: readonly string[]): void {
  const flaws = changes.flatMap(({ drawing }) => {
    const flaw = flawOf(drawing.sample);
    return flaw === null ? [] : [flawMessage(drawing, flaw)];
  });
  if (flaws.length > 0) throw new Error(`Nothing was kept.\n${flaws.join('\n')}`);
  for (const { drawing, after } of changes) {
    const path = join(APPROVED, drawing.file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, after);
  }
  for (const file of unused) rmSync(join(APPROVED, file));
  console.log(`Kept ${changes.length} drawings, and removed ${unused.length} without a sample.`);
}

async function main(args: readonly string[]): Promise<void> {
  const names = args.filter((arg) => arg !== '--accept');
  const unknown = names.filter((name) => !TOPIC_PAGES.has(name));
  if (unknown.length > 0) throw new Error(`no such page in docs-site/docs: ${unknown.join(', ')}`);
  await installSampleAssets();
  const drawings = [...TOPIC_PAGES].flatMap(([page, md]) => drawingsOf(page, md));
  const isAsked = (page: string): boolean => names.length === 0 || names.includes(page);
  const changes = findChanges(drawings.filter(({ page }) => isAsked(page)));
  const unused = unusedDrawings(drawings).filter((file) => isAsked(file.split('/')[0]!));
  if (args.includes('--accept')) {
    accept(changes, unused);
    return;
  }
  for (const { drawing, state } of changes) {
    console.log(`${state}: docs-site/docs/${drawing.page}.md:${drawing.sample.line}`);
  }
  for (const file of unused) console.log(`no sample any more: ${file}`);
  mkdirSync(dirname(REPORT), { recursive: true });
  writeFileSync(REPORT, reviewHtml(changes, TOPIC_PAGES));
  console.log(`${changes.length} drawings to look at: ${pathToFileURL(REPORT).href}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main(process.argv.slice(2));
