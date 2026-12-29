// SPDX-License-Identifier: EPL-2.0
/** `npm run docs:status`: the features whose docs are still to be written. */
import { pathToFileURL } from 'node:url';
import type { FeatureEntry } from '../../docs-site/.vitepress/catalog/schema.js';
import { CATALOG } from '../../docs-site/.vitepress/docs-pages.js';

type Task = Pick<FeatureEntry, 'id' | 'topic' | 'docsTask'>;

/** One line for each issue, with its features. */
export function openTasks(catalog: readonly Task[]): string[] {
  const byIssue = new Map<number, string[]>();
  for (const { id, topic, docsTask } of catalog) {
    if (docsTask === undefined) continue;
    byIssue.set(docsTask, [...(byIssue.get(docsTask) ?? []), `${id} (${topic}.md)`]);
  }
  return [...byIssue].sort(([a], [b]) => a - b).map(([issue, ids]) => `#${issue}: ${ids.join(', ')}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const tasks = openTasks(CATALOG);
  console.log(tasks.length === 0 ? 'All features are documented.' : tasks.join('\n'));
}
