// SPDX-License-Identifier: EPL-2.0
/**
 * Reads the topic pages under `docs-site/docs/`: which keywords have an entry,
 * and which samples belong to it. An entry is a heading with an id, then
 * `<KeywordFacts ids="…" />`, up to the next heading (page-format.md).
 */
import type { FeatureEntry } from '../../docs-site/.vitepress/catalog/schema.js';
import { anchorOf } from '../../docs-site/.vitepress/docs-pages.js';
import { parseSampleInfo } from '../../docs-site/.vitepress/sample-fence.js';
import { closesFence, openFence, type OpenFence } from './docs.js';

/** What fits beside the drawing without scrolling sideways, and one idea at a time. */
export const MAX_SAMPLE_LINES = 12;
export const MAX_SAMPLE_COLUMNS = 41;

export interface Sample {
  engine: string;
  source: string;
  /** Line of the opening fence, from 1. */
  line: number;
  /** The id of the heading above, or null when it has none. */
  heading: string | null;
}

export interface Entry {
  /** The id of the heading above, or null when it has none. */
  heading: string | null;
  /** Catalog ids. */
  ids: string[];
  samples: Sample[];
}

export interface TopicPage {
  entries: Entry[];
  /** Every sample on the page, also those outside an entry. */
  samples: Sample[];
}

const HEADING = /^#{1,6} .*?(?:\{#([\w-]+)\})?\s*$/;
const FACTS = /^<KeywordFacts ids="([^"]*)" \/>\s*$/;

/** Collects the pieces of a page, line by line. */
class PageReader implements TopicPage {
  readonly entries: Entry[] = [];
  readonly samples: Sample[] = [];
  private heading: string | null = null;
  private entry: Entry | null = null;
  private fence: (OpenFence & { line: number }) | null = null;

  read(text: string, line: number): void {
    if (this.fence) this.readFence(text, this.fence);
    else {
      const opened = openFence(text);
      if (opened) this.fence = { ...opened, line };
      else this.readProse(text);
    }
  }

  private readFence(text: string, fence: OpenFence & { line: number }): void {
    if (!closesFence(text, fence)) {
      fence.lines.push(text);
      return;
    }
    this.fence = null;
    const info = parseSampleInfo(fence.info);
    if (!info) return;
    const source = fence.lines.join('\n');
    const sample = { engine: info.engine, source, line: fence.line, heading: this.heading };
    this.samples.push(sample);
    this.entry?.samples.push(sample);
  }

  private readProse(text: string): void {
    const heading = HEADING.exec(text);
    if (heading) {
      this.heading = heading[1] ?? null;
      this.entry = null;
    }
    const facts = FACTS.exec(text);
    if (facts) {
      this.entry = { heading: this.heading, ids: facts[1]!.split(/\s+/), samples: [] };
      this.entries.push(this.entry);
    }
  }
}

export function readTopicPage(md: string): TopicPage {
  const reader = new PageReader();
  md.split('\n').forEach((text, i) => reader.read(text, i + 1));
  return reader;
}

/**
 * Differences between the catalog and the pages: a feature of a written page
 * without an entry or a docs task, an entry that names no feature of its page, a heading
 * whose id is not the anchor other pages link to, an entry without a sample.
 */
export function coverageProblems(
  catalog: readonly FeatureEntry[],
  pages: ReadonlyMap<string, TopicPage>,
): string[] {
  return [...pages].flatMap(([topic, { entries }]) => {
    const features = new Map(catalog.filter((f) => f.topic === topic).map((f) => [f.id, f]));
    const listed = entries.flatMap(({ ids }) => ids);
    return [
      ...[...features.values()].filter((f) => !listed.includes(f.id) && f.docsTask === undefined)
        .map(({ id }) => `${id} has no entry`),
      ...listed.filter((id) => !features.has(id)).map((id) => `${id} is not a feature of this page`),
      ...listed.filter((id, i) => listed.indexOf(id) < i).map((id) => `${id} has two entries`),
      ...entries.flatMap((entry) => entryProblems(entry, features)),
    ].map((problem) => `${topic}: ${problem}`);
  });
}

function entryProblems(entry: Entry, features: ReadonlyMap<string, FeatureEntry>): string[] {
  const first = features.get(entry.ids[0]!);
  if (!first) return [];
  const problems: string[] = [];
  if (entry.heading !== anchorOf(first)) {
    problems.push(`the heading above ${first.id} needs {#${anchorOf(first)}}`);
  }
  if (entry.samples.length === 0) problems.push(`${first.id} has no sample`);
  return problems;
}
