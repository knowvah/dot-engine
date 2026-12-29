// SPDX-License-Identifier: EPL-2.0

/**
 * The shape of the feature catalog: every Graphviz feature dot-engine knows, read
 * from the code and not from documentation. `<kind>.json` next to this file holds
 * the entries of one kind, sorted by id. Client-safe: no Node.js APIs.
 */

export const CATALOG_KINDS = [
  'attribute', 'type', 'shape', 'arrow', 'style', 'color', 'html', 'syntax', 'engine', 'format',
] as const;
const ORIGINS = ['graphviz', 'dot-engine'] as const;
const PLACES = ['graph', 'cluster', 'subgraph', 'node', 'edge'] as const;
const STATUSES = ['works', 'partial', 'ignored', 'throws', 'removed'] as const;
const ASSET_STATES = ['current', 'wrong', 'outdated'] as const;

export interface FeatureEntry {
  /** `<kind>:<name>`, e.g. `attribute:rankdir`. */
  id: string;
  kind: (typeof CATALOG_KINDS)[number];
  name: string;
  /** Who added it: Graphviz, or dot-engine on top of it. */
  origin: (typeof ORIGINS)[number];
  appliesTo: (typeof PLACES)[number][];
  engines: string[] | 'all';
  /** The id of a `type` entry, or `string`, `int` or `double`. */
  type: string | null;
  default: string | null;
  minimum: string | null;
  /** Closed value sets only. */
  values: string[] | null;
  /** What dot-engine does with it, measured against native Graphviz. */
  status: (typeof STATUSES)[number];
  /** Shown to readers. Required unless the status is `works`. */
  statusNote: string | null;
  evidence: {
    /** `file:line` in the Graphviz source. */
    c: string | null;
    /** `file:line` in dot-engine. */
    port: string | null;
    /** `<engine> <format>: <DOT>`, a graph that native Graphviz and dot-engine draw the same. */
    render: string | null;
  };
  /** Why removing the feature from a sample may change nothing. */
  noVisibleEffect: string | null;
  assets: { ref: string; state: (typeof ASSET_STATES)[number] }[];
  /** The page under `docs-site/docs/` that explains it. */
  topic: string | null;
  /**
   * The issue that will bring the docs up to date. A feature may then be merged
   * without an entry on its page. Take it out when the docs are done.
   */
  docsTask?: number;
}

/** Says what is wrong with a value, or null. */
type Check = (value: unknown) => string | null;
type Fields = Record<string, unknown>;

const PRIMITIVES = ['string', 'int', 'double'];
const FILE_LINE = /^[\w./-]+:\d+$/;

const isText = (value: unknown): value is string => typeof value === 'string' && value !== '';
const isObject = (value: unknown): value is Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const text: Check = (value) => (isText(value) ? null : 'is not a string');
const textOrNull: Check = (value) => (value === null || isText(value) ? null : 'is not a string or null');
const oneOf = (allowed: readonly string[]): Check => (value) =>
  allowed.includes(value as string) ? null : `"${String(value)}" is not one of ${allowed.join(', ')}`;
const listOf = (accepts: (item: unknown) => boolean): Check => (value) => {
  if (!Array.isArray(value)) return 'is not a list';
  const bad = value.find((item) => !accepts(item));
  return bad === undefined ? null : `has ${JSON.stringify(bad)}`;
};
const isAsset = (item: unknown): boolean =>
  isObject(item) && isText(item.ref) && ASSET_STATES.includes(item.state as never);

const FIELD_CHECKS: Record<Exclude<keyof FeatureEntry, 'docsTask'>, Check> = {
  id: text,
  kind: oneOf(CATALOG_KINDS),
  name: text,
  origin: oneOf(ORIGINS),
  appliesTo: listOf((item) => PLACES.includes(item as never)),
  engines: (value) => (value === 'all' ? null : listOf(isText)(value)),
  type: textOrNull,
  default: textOrNull,
  minimum: textOrNull,
  values: (value) => (value === null ? null : listOf(isText)(value)),
  status: oneOf(STATUSES),
  statusNote: textOrNull,
  evidence: (value) => (isObject(value) ? null : 'is not an object'),
  noVisibleEffect: textOrNull,
  assets: listOf(isAsset),
  topic: textOrNull,
};

function fieldProblems({ docsTask, ...entry }: Fields): string[] {
  const unknown = Object.keys(entry).filter((field) => !(field in FIELD_CHECKS));
  const problems = unknown.map((field) => `unknown field "${field}"`);
  if (docsTask !== undefined && !(Number.isInteger(docsTask) && Number(docsTask) > 0)) {
    problems.push('docsTask is not the number of an issue');
  }
  for (const [field, check] of Object.entries(FIELD_CHECKS)) {
    const problem = field in entry ? check(entry[field]) : 'is missing';
    if (problem !== null) problems.push(`${field} ${problem}`);
  }
  return problems;
}

function evidenceProblems({ origin, evidence }: FeatureEntry): string[] {
  const problems = (['c', 'port'] as const)
    .filter((side) => evidence[side] !== null && !FILE_LINE.test(evidence[side]))
    .map((side) => `${side} evidence "${evidence[side]}" is not a file:line`);
  if (origin === 'graphviz' && evidence.c === null) problems.push('no C evidence');
  return problems;
}

function statusProblems({ status, statusNote, evidence }: FeatureEntry): string[] {
  const problems: string[] = [];
  if (status !== 'works' && statusNote === null) problems.push(`status "${status}" needs a statusNote`);
  if (status === 'works' && evidence.port === null && evidence.render === null) {
    problems.push('no dot-engine evidence, neither a file:line nor a render');
  }
  return problems;
}

function referenceProblems(entry: FeatureEntry, ids: ReadonlyMap<string, number>): string[] {
  const problems: string[] = [];
  const id = `${entry.kind}:${entry.name}`;
  if (entry.id !== id) problems.push(`id is not "${id}"`);
  if (entry.type !== null && !PRIMITIVES.includes(entry.type) && !ids.has(entry.type)) {
    problems.push(`type "${entry.type}" is not in the catalog`);
  }
  return problems;
}

/** Everything that is wrong with the catalog, each line starting with the entry's id. */
export function catalogProblems(entries: readonly FeatureEntry[]): string[] {
  const ids = new Map<string, number>();
  for (const { id } of entries) ids.set(id, (ids.get(id) ?? 0) + 1);
  const problems = entries.flatMap((entry) => {
    const wrongFields = fieldProblems(entry as unknown as Fields);
    const found = wrongFields.length > 0 ? wrongFields : [
      ...evidenceProblems(entry), ...statusProblems(entry), ...referenceProblems(entry, ids),
    ];
    return found.map((problem) => `${entry.id}: ${problem}`);
  });
  const repeated = [...ids].filter(([, count]) => count > 1);
  return [...problems, ...repeated.map(([id, count]) => `${id}: id is used ${count} times`)];
}
