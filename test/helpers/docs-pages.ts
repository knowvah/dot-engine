// SPDX-License-Identifier: EPL-2.0
/** The English topic pages, by name without `.md`. */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './feature-sources.js';

export const DOCS_ROOT = join(ROOT, 'docs-site/docs');

export const TOPIC_PAGES: ReadonlyMap<string, string> = new Map(
  readdirSync(DOCS_ROOT).filter((file) => file.endsWith('.md')).sort()
    .map((file) => [file.replace(/\.md$/, ''), readFileSync(join(DOCS_ROOT, file), 'utf8')]),
);
