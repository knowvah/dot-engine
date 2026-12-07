// SPDX-License-Identifier: EPL-2.0
//
// Corpus enumerator for the dot parity survey (mission: dot-corpus-harness, T1).
//
// Walks the graphviz C test corpus, collects every `*.gv` / `*.dot` input, and
// classifies each as `applicable` (a default-engine DOT graph the survey will
// render) or `quarantined` with an explicit reason from the taxonomy in
// plans/mission-dot-corpus-harness/decisions.md. Output is a committed
// `corpus-manifest.json` consumed by T2 (survey.ts).
//
// This is dev/test infra: Node-only, never imported by src/index.ts. It does
// NOT render or lay out — only cheap structural (regex/scan) classification.
// Full-render parse failures are discovered later by T2 (parse-unsupported).

import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, dirname, basename } from 'node:path';
import { ORACLE_CORPUS_ROOT } from './oracle-paths.mjs';

/** A single classified corpus entry (interface contract consumed by T2). */
export interface CorpusEntry {
  id: string;
  path: string; // relative to the corpus root
  engine: 'dot';
  status: 'applicable' | 'quarantined';
  reason?: QuarantineReason;
}

/** Quarantine reasons — the locked taxonomy (decisions.md). */
export type QuarantineReason =
  | 'engine-deferred'
  | 'gvpr'
  | 'multi-graph'
  | 'include'
  | 'non-graph'
  | 'raster-only-ref'
  | 'parse-unsupported'
  | 'malformed'
  | 'perf'
  /** DOT used as a config/settings format, not a layout input (smyrna GUI). */
  | 'not-a-layout-test'
  /** The native oracle itself aborts, so there is no reference to compare. */
  | 'oracle-crash'
  /**
   * An input upstream added in a newer oracle, set aside until the issue that
   * admits it runs (ADR-0004 decision 4). 16.1.3's seven are #357;
   * #298 admitted 16.1.2's.
   */
  | 'pending-input';

/** Non-dot engines: an explicit `layout=` to one of these defers the input. */
const FORCE_ENGINES = ['neato', 'fdp', 'sfdp', 'circo', 'twopi', 'osage', 'patchwork'];

// Brace literals built from char codes so no `{`/`}` appears inside a regex
// literal or comparison — lizard's TS tokenizer loses brace balance otherwise
// and falsely merges adjacent functions (a known false positive).
const LBRACE = String.fromCharCode(123); // {
const RBRACE = String.fromCharCode(125); // }
const DQUOTE = String.fromCharCode(34); // "

/** `graph`/`digraph` header (case-insensitive) OR a single brace. */
const GRAPH_OR_BRACE = new RegExp(
  '\\b(?:di)?graph\\b|[' + LBRACE + RBRACE + ']',
  'gi',
);
/** A double-quoted DOT string (with escapes). */
const DQ_STRING = new RegExp(
  DQUOTE + '(?:\\\\.|[^' + DQUOTE + '\\\\])*' + DQUOTE,
  'g',
);
/** `layout=<engine>` with an optional opening quote; captures the engine name. */
const LAYOUT_ATTR = new RegExp('\\blayout\\s*=\\s*' + DQUOTE + '?([a-z]+)', 'i');

// Slash/star built from char codes so the comment regexes below contain no
// literal `//`, `/*`, or `*/` — which lizard's tokenizer would read as actual
// comments and run past a function's closing brace (false-merge artifact).
const SLASH = String.fromCharCode(47); // /
const STAR = String.fromCharCode(42); // *
/** A C-style block comment. */
const BLOCK_COMMENT = new RegExp(SLASH + '\\' + STAR + '[\\s\\S]*?\\' + STAR + SLASH, 'g');
/** A line comment (`#` or `//`) including leading whitespace, keeping the newline. */
const LINE_COMMENT = new RegExp('(^|\\n)\\s*(#|' + SLASH + SLASH + ')[^\\n]*', 'g');

/** Default corpus root; overridable via argv[2] or CORPUS_ROOT. */
export function corpusRoot(): string {
  return process.argv[2] ?? process.env.CORPUS_ROOT ?? ORACLE_CORPUS_ROOT;
}

/** Recursively collect `*.gv` and `*.dot` files under `dir`. */
function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      walk(full, out);
    } else if (/\.(gv|dot)$/i.test(name)) {
      out.push(full);
    }
  }
  return out;
}

/**
 * Strip C/C++-style comments and quoted strings so structural scans (graph
 * keyword counting, brace depth) don't trip on graph text inside labels.
 * Replaces string/comment bodies with spaces to preserve offsets loosely.
 */
function stripComments(src: string): string {
  return src.replace(BLOCK_COMMENT, ' ').replace(LINE_COMMENT, '$1');
}

/** Additionally blank double-quoted string bodies (for keyword/brace scans). */
function stripCommentsAndStrings(src: string): string {
  return stripComments(src).replace(DQ_STRING, DQUOTE + DQUOTE);
}

/**
 * Count top-level (brace-depth 0) graph headers. The pattern `\b(?:di)?graph\b`
 * matches `graph` and `digraph` but NOT `subgraph` (no word boundary precedes
 * the inner `graph` and the optional `di` is absent), so subgraphs are skipped
 * without a separate guard.
 */
function topLevelGraphCount(stripped: string): number {
  let depth = 0;
  let count = 0;
  GRAPH_OR_BRACE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = GRAPH_OR_BRACE.exec(stripped)) !== null) {
    const tok = m[0];
    if (tok === LBRACE) depth++;
    else if (tok === RBRACE) depth = Math.max(0, depth - 1);
    else if (depth === 0) count++;
  }
  return count;
}

/** Detect an explicit `layout=<engine>` selecting a non-dot engine. */
function forcedEngine(stripped: string): string | null {
  const m = stripped.match(LAYOUT_ATTR);
  const engine = m?.[1]?.toLowerCase();
  return engine && FORCE_ENGINES.includes(engine) ? engine : null;
}

/** Classify one input's source text. Cheap structural checks only (T1). */
export function classify(src: string): { status: CorpusEntry['status']; reason?: QuarantineReason } {
  if (/^\s*#include\b/m.test(src)) return { status: 'quarantined', reason: 'include' };
  const graphs = topLevelGraphCount(stripCommentsAndStrings(src));
  if (graphs === 0) return { status: 'quarantined', reason: 'non-graph' };
  if (graphs > 1) return { status: 'quarantined', reason: 'multi-graph' };
  if (forcedEngine(stripComments(src))) return { status: 'quarantined', reason: 'engine-deferred' };
  return { status: 'applicable' };
}

/** Stable slug from a relative path: drop extension, `/` → `-`. */
function slug(relPath: string): string {
  // A path starting `../` comes from the SIBLING root (the upstream tree
  // outside tests/); it is prefixed `tree-` so provenance is visible in every
  // id, dashboard row and journal reference, and so the two roots can never
  // collide as directories are added upstream.
  const outside = relPath.startsWith('../');
  const base = (outside ? relPath.slice(3) : relPath)
    .replace(/\.(gv|dot)$/i, '').replace(/[/\\]/g, '-');
  return outside ? 'tree-' + base : base;
}

/**
 * Manually-triaged quarantines, keyed by corpus-relative path. These inputs
 * pass structural classification AND parse + render, so `classify()` (cheap
 * structural scan only) cannot catch them — they are force-quarantined here
 * after a human triage decision recorded in
 * plans/mission-dot-corpus-harness/decision-journal.md.
 *
 * - `2782.dot` — `malformed`: fuzzer input. Native dot itself emits HTML parse
 *   errors on its broken labels and produces a degenerate ~106302 × 10495018 pt
 *   canvas from a nonsense `minlen=283647`; the survey reports maxDelta 5572860,
 *   a single offset element at that astronomical scale. Sub-pixel parity is
 *   meaningless, so it is left as poorly-formed rather than chased.
 *
 * - `1308_1.dot`, `1474.dot`, `1489.dot`, `1494.dot`, `1676.dot` — `malformed`:
 *   oss-fuzz adversarial inputs (random bytes, HTML-injection payloads, NEL line
 *   terminators, invalid UTF-8). Native dot renders them ONLY via two permissive
 *   lex/yacc behaviours: (1) `scan.l` lets a NUMBER absorb one trailing letter
 *   then `chkNum`+`yyless` splits a badly-delimited token like `1d0`/`-8p`/`0n`
 *   into two atoms; (2) the yacc parser RECOVERS from syntax errors mid-graph
 *   and renders the partial result (each emits "syntax error near …" yet still
 *   produces SVG). The port's PEG grammar (`dot.pegjs`) is the spec and has no
 *   yacc-style error recovery; it legitimately rejects out-of-grammar input.
 *   Decision (2026-06): the grammar is authoritative — do NOT replicate yacc's
 *   permissive recovery to match garbage output for adversarial fuzz. Quarantine
 *   as malformed, mirroring the `2782.dot` precedent.
 *
 * - `2854.dot` — `perf` (TEMPORARY): the port renders this graph correctly but
 *   takes ~13.6 min (perf.json portMs ~817795), dominating the survey wall-clock
 *   on its own. The slowness is pre-existing (reproduces on clean main without any
 *   recent flat-edge change) and unrelated to layout correctness — it is already
 *   `diverged` (maxΔ 6027). Quarantined to keep the parity gate tractable while the
 *   render-time hot path is profiled. NOT a correctness exclusion; revisit under a
 *   perf mission (cf. plans/future/profile-native-hang-graphs.md). The other slow
 *   graphs (2646/2371/2343/2108/2095_1, all <6 min) stay in the survey.
 */
const MANUAL_QUARANTINE: Record<string, QuarantineReason> = {
  // Code review: no oracle-free test exercises buildManifest on a fixture
  // tree, so MANUAL_QUARANTINE edits are checked only against the committed
  // manifest. Revisit if MANUAL_QUARANTINE changes again without the oracle
  // checkout present.
  '2782.dot': 'malformed',
  '1308_1.dot': 'malformed',
  '1474.dot': 'malformed',
  '1489.dot': 'malformed',
  '1494.dot': 'malformed',
  '1676.dot': 'malformed',
  '2854.dot': 'perf',

  // --- graphviz 16.1.2 inputs (issue #298), added 2026-12-02 -------------
  // The ORACLE (native 16.1.2 carried, `dot -Tsvg`) dies on SIGSEGV (exit 139)
  // on this one, so there is no reference to compare against. Upstream knows:
  // tests/test_regression.py marks test_2760 `xfail` against graphviz issue
  // 2760. The other six inputs 16.1.2 added (2745, 2762, 2762_1, 2764, 2764_1,
  // 2870_3) are applicable.
  //
  // Re-test every `oracle-crash` entry on an oracle bump, with the names
  // oracle-paths.mjs exports:
  //   GVBINDIR=<ORACLE_GVBINDIR> <ORACLE_DOT_BIN> -Tsvg \
  //     <ORACLE_CORPUS_ROOT>/2760.dot >/dev/null; echo $?
  // An exit on a signal (139) keeps the entry. Exit 0 is a render, and exit 1
  // with no output is a render skip, which the survey holds as an applicable
  // `oracle-error` row: for either, remove the entry and re-run this script.
  '2760.dot': 'oracle-crash',

  // --- graphviz 16.1.3 inputs (issue #356), added 2026-12-07 ---------------
  // 16.1.3's tests/ adds these seven and changes no other input. They are set
  // aside until #357 admits them (ADR-0006, AD-1); #357 removes these lines.
  '2750.dot': 'pending-input',
  '2753.dot': 'pending-input',
  '2754.dot': 'pending-input',
  '2879.dot': 'pending-input',
  '2880.dot': 'pending-input',
  'xdot_span.dot': 'pending-input',
  'xdot_slash_span.dot': 'pending-input',

  // --- sibling root (outside tests/), added 2026-07-27 -------------------
  // smyrna GUI settings files: DOT used as a CONFIG format (check_box_*,
  // hostbtncolor*, topologicalfisheye*), not layout inputs. They render, but a
  // parity verdict on them measures nothing.
  '../share/gui/attr_widgets.dot': 'not-a-layout-test',
  '../share/gui/template.dot': 'not-a-layout-test',

  // --- admitted by issue #298: a render skip is not a crash -------------
  // Six inputs stood here as `oracle-crash` and are applicable now, because
  // the oracle exits 1 with no output on them instead of dying on a signal:
  //   2746.dot, 2761.dot, 2761_1.dot (issue #148; native 16.1.1 died on
  //     SIGSEGV, native 16.1.2 reports a layout error);
  //   ../doc/infosrc/record.dot, ../doc/dotguide/structs.dot,
  //     ../graphs/directed/structs.gv (`lib/pathplan/shortest.c:194:
  //     destination point not in any triangle`, as on `graphs-structs`).
};

/** Build the manifest from the corpus root, ensuring unique ids. */
/**
 * Files of the upstream tree that live OUTSIDE the corpus root — `graphs/`,
 * `doc/`, `contrib/`, `share/`, `tclpkg/`.
 *
 * The universe was `tests/` alone until 2026-07-27, which was simply too
 * narrow: 155 further inputs ship in the same repo we treat as the canonical
 * spec, 97 of them under basenames `tests/` does not have. Sweeping them turned
 * up 5 real divergences that no track could see.
 *
 * They are recorded as paths RELATIVE TO THE CORPUS ROOT (`../graphs/...`), so
 * every existing consumer's `join(ROOT, path)` keeps resolving and no existing
 * id changes. Re-rooting to the repo top instead would rename every id
 * (`2559` -> `tests-2559`) and invalidate every baseline, acceptance registry
 * and journal reference at once.
 *
 * `.git`, `build` and `.claude` (agent worktrees — ~960 stray .dot files) are
 * excluded; so is the corpus root itself, which is walked separately.
 */
function siblingFiles(root: string): string[] {
  const top = dirname(root);
  const skip = new Set(['.git', '.claude', 'build', basename(root)]);
  const out: string[] = [];
  for (const name of readdirSync(top)) {
    if (skip.has(name)) continue;
    const full = join(top, name);
    try {
      if (statSync(full).isDirectory()) walk(full, out);
      else if (/\.(gv|dot)$/i.test(name)) out.push(full);
    } catch { /* unreadable entry — skip */ }
  }
  return out;
}

export function buildManifest(root: string): CorpusEntry[] {
  const files = [...walk(root), ...siblingFiles(root)].sort();
  const seen = new Map<string, number>();
  const entries: CorpusEntry[] = [];
  for (const full of files) {
    const relPath = relative(root, full).replace(/\\/g, '/');
    let id = slug(relPath);
    const n = seen.get(id) ?? 0;
    seen.set(id, n + 1);
    if (n > 0) id = `${id}-${n}`;
    const manual = MANUAL_QUARANTINE[relPath];
    const { status, reason } = manual
      ? { status: 'quarantined' as const, reason: manual }
      : classify(readFileSync(full, 'utf8'));
    entries.push({ id, path: relPath, engine: 'dot', status, ...(reason ? { reason } : {}) });
  }
  return entries;
}

/** Summarise counts for README / logging. */
export function summarise(entries: CorpusEntry[]): {
  total: number;
  applicable: number;
  quarantined: Record<string, number>;
} {
  const quarantined: Record<string, number> = {};
  let applicable = 0;
  for (const e of entries) {
    if (e.status === 'applicable') applicable++;
    else quarantined[e.reason ?? 'unknown'] = (quarantined[e.reason ?? 'unknown'] ?? 0) + 1;
  }
  return { total: entries.length, applicable, quarantined };
}

// CLI entry: write corpus-manifest.json next to this file and print a summary.
const isMain =
  process.argv[1] !== undefined &&
  import.meta.url === new URL(`file://${process.argv[1]}`).href;
if (isMain) {
  const root = corpusRoot();
  const entries = buildManifest(root);
  const outPath = new URL('./corpus-manifest.json', import.meta.url);
  writeFileSync(outPath, JSON.stringify(entries, null, 2) + '\n');
  const s = summarise(entries);
  process.stderr.write(
    `corpus root: ${root}\n` +
      `total: ${s.total}  applicable: ${s.applicable}\n` +
      `quarantined: ${JSON.stringify(s.quarantined)}\n`,
  );
}
