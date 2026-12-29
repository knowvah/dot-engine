// SPDX-License-Identifier: EPL-2.0
/** The graphs in the docs that are not live samples: `graphviz` and plain `dot` fences. */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOCS_ROOT, TOPIC_PAGES } from './docs-pages.js';

const GUIDE_ROOT = join(DOCS_ROOT, '../guide');
const GUIDES = readdirSync(GUIDE_ROOT).filter((file) => file.endsWith('.md')).sort();

const DIAGRAM = /^```(?:graphviz|dot(?! sample))[^\n]*\n([\s\S]*?)^```$/gm;

const diagrams = (markdown: string): string[] => [...markdown.matchAll(DIAGRAM)].map((match) => match[1]!);

/** Page and diagrams, for the pages that have some. */
export const DIAGRAMS: ReadonlyArray<readonly [page: string, sources: string[]]> = [
  ...[...TOPIC_PAGES].map(([page, markdown]) => [`docs/${page}`, diagrams(markdown)] as const),
  ...GUIDES.map((file) => [`guide/${file.slice(0, -3)}`, diagrams(readFileSync(join(GUIDE_ROOT, file), 'utf8'))] as const),
].filter(([, sources]) => sources.length > 0);
