<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dot corpus parity survey

A **differential parity survey** over the real
[graphviz](https://gitlab.com/graphviz/graphviz/-/tree/main/tests) **dot** test corpus.
It renders every dot-targetable input through the native `dot` oracle and
through @knowvah/dot-engine, diffs the two SVGs, and reports a parity dashboard plus a
triaged divergence backlog.

This is a **report, not a gate**. Hundreds of inputs legitimately diverge — that
is the data. It is intentionally **separate** from the curated must-pass golden
suite (`test/golden/suite.test.ts`): the survey never adds inputs to, or turns
red, that suite (mission decision AD-1). All survey code is Node-only under
`test/corpus/` and is never imported by `src/index.ts`.

> Mission brief: `plans/mission-dot-corpus-harness/`.

## Pipeline

| Stage | Script | Output |
|-------|--------|--------|
| T1 enumerate + classify | `enumerate.ts` | `corpus-manifest.json` |
| T2 **rules survey** (headless oracle vs port `EstimateTextMeasurer`) | `survey.ts` (+ `render-one.ts`) | `parity-rules.json` |
| T2-gate no-regression check | `rules-gate.ts` | exit 0/1 |
| T3 dashboard + triage | `dashboard.ts` | `PARITY-dot.md` |

```
enumerate.ts ──▶ corpus-manifest.json ──▶ survey.ts ──▶ parity-rules.json ──▶ dashboard.ts ──▶ PARITY-dot.md
```

The **rules survey** is the canonical layout survey (mission `fix-xcoord-position`,
ADR-3). It diffs the port (default `EstimateTextMeasurer`) against native `dot`
run **headless** (core + dot_layout plugins only → `estimate_textspan_size`), so
it is deterministic and font-stack-independent on every platform. The older pango
baseline (port `LutTextMeasurer` vs native dot + pango) is **retired**: its
incidental kerning/charset coverage now lives in the Batch-2 measurement tests
(`src/common/textmeasure.bundled-font.test.ts`). It stays runnable as
`survey:baseline` for diagnosis only — see `rules-known-divergences.md`.

## Running it

```sh
# T1 — classify every .gv/.dot under the corpus root, write corpus-manifest.json
npx tsx test/corpus/enumerate.ts [corpusRoot]

# T2 — build the headless oracle GVBINDIR, then render + diff every applicable
#      input against it, writing parity-rules.json (the primary survey)
npm run survey

# T2-gate — fail if any graph REGRESSES vs the retired pango baseline
npm run survey:gate

# T3 — render the parity report into the PARITY-dot.md dashboard
npm run survey:dashboard

# Legacy pango baseline (port LutTextMeasurer vs native dot + pango); diagnosis only
npm run survey:baseline
```

## Performance dashboard (speed, peer to parity)

PARITY tracks *correctness*; **PERF** tracks *speed* — warm in-process
`renderSvg()` time vs native `dot`, against the **≤3× native** fidelity target.
Unlike the survey (one cold `tsx` subprocess per render), the bench loads the
shipped **bundle** once in a pool of resident, JIT-primed worker threads and
times the pure render, so the numbers reflect the warm steady state a long-lived
consumer actually sees.

| Stage | Script | Output |
|-------|--------|--------|
| P1 bench (warm port vs native) | `bench.mjs` (+ `bench-worker.mjs`) | `perf.json` |
| P2 perf dashboard | `perf-dashboard.mjs` | `PERF.md` |

```sh
npm run build:js                       # bench times the dist bundle
node test/corpus/bench.mjs             # warm pool of floor(cpus/2) workers
node test/corpus/perf-dashboard.mjs    # render perf.json -> PERF.md
```

Light graphs run at the full pool; heavy graphs (native > 2s) are timed serially
by default for contention-free numbers (concurrent big renders inflate the single
sample materially). Set `BENCH_HEAVY_POOL>1` for a faster, noisier scan. A
per-render cap (`BENCH_CAP_MS`, default 180s) SIGKILLs a true hang.
Env: `BENCH_POOL`, `BENCH_CAP_MS`, `BENCH_IDS`, `BENCH_LIMIT`, `BENCH_HEAVY_MS`,
`BENCH_HEAVY_POOL`, `BENCH_BUDGET_MULT`.

### Configuration (env / argv)

| Variable | Default | Meaning |
|----------|---------|---------|
| `CORPUS_ROOT` (or `enumerate.ts` argv[1]) | `~/git/graphviz-16.1.3/tests` | Corpus input tree to walk: the pristine oracle checkout's own `tests/` (`ORACLE_CORPUS_ROOT` in `oracle-paths.mjs`). |
| `DOT_BIN` | `~/git/sseely/graphviz-carried-1613/build/cmd/dot/dot` | Native oracle binary: the carried 16.1.3 build (`ORACLE_DOT_BIN` in `oracle-paths.mjs`; ADR-0006, ADR-0003). |
| `GVBINDIR` | `/tmp/ghl1613-carried` for `dot`, `/tmp/ghl1613-carried-all` for other engines | Oracle plugin dir (`ORACLE_GVBINDIR`, `ORACLE_GVBINDIR_ALL` in `oracle-paths.mjs`; built by `build-carried-oracle.sh`, regenerated with `gen-headless-gvbindir.sh [all]`). |
| `ORACLE_CACHE` | `~/.cache/dot-engine/oracle/<NATIVE_INVOCATION>/oracle/<sig>` | Cache of oracle SVGs (AD-3; `oracle-env.ts:oracleCacheRoot`). |
| `RENDER_TIMEOUT_MULT` | 3 | Port budget = `max(MULT × native, FLOOR)`. |
| `RENDER_TIMEOUT_FLOOR_MS` | 180000 | Lower bound on the port budget (3 min). |
| `ORACLE_TIMEOUT_MS` | 300000 | Oracle cap — generous so slow-but-valid natives finish. |

The port's budget is **`max(3× native, 3 min)`**, not a flat wall clock: a graph
that is merely slow-but-valid (e.g. 2108 renders in ~70s, native ~12s) is *not* a
timeout. Native time is read from the canonical `native-timings.json` when present
(see the perf section) so the budget is stable run-to-run.

Oracle reference SVGs are generated on demand by the local native binary into a
**gitignored** cache and reused across runs. They are **never committed** — only
the manifest, `parity.json`, `PARITY-dot.md`, and the harness code are (AD-3).

### Native working directory

Every native render of a corpus input runs with the corpus root (`CORPUS_ROOT`,
default `ORACLE_CORPUS_ROOT`) as its working directory, as upstream's own test
suite runs it; the input path stays absolute. Native resolves a relative image
name (`image=`, `shapefile=`, `imagepath=`) against its working directory, and
the corpus names its images relative to `tests/` (`graphs/user_shapes.gv` names
`graphs/jcr.gif`). Run from the repository root, those inputs rendered without
their images, or failed outright on 16.1.2 (#314). `native-cwd.test.ts` fails on
any native spawn under `test/corpus/` that passes no `cwd`.

Native caches live under `<cache>/dot-engine/oracle/<NATIVE_INVOCATION>/`
(`oracle-env.ts`). The segment names the invocation (`cwd-corpus-root`), so
renders and failure records written under the old working directory are never
reused; delete the old `<cache>/dot-engine/oracle/<kind>` directories at will.

### Images

The port takes image sizes from a caller-registered sizer and reads no files.
Every `render-one*.ts` worker registers
[`corpus-image-sizer.ts`](corpus-image-sizer.ts) before it renders: it finds a
name as native's `safefile` does (the corpus root, then the root graph's
`imagepath` directories) and reads png, gif, jpeg and svg sizes with ports of
`gvusershape.c`'s readers. A name it cannot find gives no size, so the port
prints the same open warning native does; an image of any other type throws,
so the row is a loud port error rather than a silent wrong verdict (#314).

## Classification (T1)

`enumerate.ts` walks the corpus root, collects every `*.gv` / `*.dot` file, and
classifies each with cheap structural checks (no rendering — that is T2):

- **applicable** — a single default-engine DOT graph; the survey renders it.
- **quarantined** — recorded with an explicit `reason`, **not** surveyed this
  mission:

| reason | meaning |
|--------|---------|
| `engine-deferred` | selects a non-dot engine via `layout=neato\|fdp\|sfdp\|circo\|twopi\|osage\|patchwork` (dot-first scope, AD-4). A follow-on mission extends the harness to force engines. |
| `multi-graph` | file defines more than one top-level graph (a CLI multi-document concern). |
| `gvpr` | gvpr script / graph-stream transform (out of scope). |
| `include` / `non-graph` | `#include`, shape file, or not a DOT graph. |
| `raster-only-ref` | only meaningful against a raster format the port does not emit. |
| `parse-unsupported` | the parser legitimately rejects the input (usually surfaced by T2 as `errored`; feeds the parser-gap backlog). |
| `malformed` | adversarial / fuzzer-corrupted input (random bytes, HTML-injection, invalid UTF-8). Native dot only renders it via permissive lex/yacc error-recovery (badly-delimited-number splitting + mid-graph syntax-error recovery) producing degenerate output. The port's PEG grammar is authoritative and rejects out-of-grammar input; we do not replicate yacc's recovery to match garbage. Hand-triaged in `enumerate.ts` `MANUAL_QUARANTINE`. |
| `perf` | the port renders the input, but so slowly that it alone dominates the survey's wall clock. Temporary, not a correctness exclusion. Hand-triaged in `MANUAL_QUARANTINE`. |
| `not-a-layout-test` | DOT used as a settings format, not as a layout input (the smyrna GUI files under `share/gui/`). It renders, but a verdict on it measures nothing. Hand-triaged in `MANUAL_QUARANTINE`. |
| `oracle-crash` | the native oracle dies on a signal (for example exit 139, SIGSEGV), so there is no reference to compare. Hand-triaged in `MANUAL_QUARANTINE`. An oracle that exits 1 with no output on a layout error is **not** a crash: that is a render skip, and the input stays applicable with the verdict `oracle-error`. Re-test every `oracle-crash` entry on an oracle bump, with the names `oracle-paths.mjs` exports: `GVBINDIR=<ORACLE_GVBINDIR> <ORACLE_DOT_BIN> -Tsvg <ORACLE_CORPUS_ROOT>/<file> >/dev/null; echo $?`. An exit on a signal (139) keeps the entry; exit 0 (a render) or exit 1 with no output (an `oracle-error` row) removes it: delete the entry from `MANUAL_QUARANTINE`, regenerate the manifest (`npx tsx test/corpus/enumerate.ts`), and update `TOTALS` in `corpus-manifest.test.ts` and the totals below together. No entry carries it today: #357 admitted `2760`, the last one. |
| `pending-input` | an input a newer oracle's `tests/` adds, set aside until the issue that admits it runs (ADR-0004 decision 4). No entry carries it today. |

### Current totals

Run `npx tsx test/corpus/enumerate.ts` to regenerate. As of the last run over
`~/git/graphviz-16.1.3/tests` and its sibling roots (corpus 1021 files):

- **applicable: 1002** (#357 admitted the seven inputs graphviz 16.1.3 added,
  and `2760`)
- quarantined: `engine-deferred` 7, `malformed` 6, `multi-graph` 3,
  `not-a-layout-test` 2, `perf` 1

`corpus-manifest.test.ts` pins these totals (`TOTALS`): update both together.

## Verdicts (T2)

Each applicable input gets one verdict in `parity.json`:

| verdict | meaning |
|---------|---------|
| `conformant` | port SVG matches oracle within the `deterministic` tolerance (±0.01 on numeric values, exact non-numeric content). See [`docs/conformance.md`](../../docs/conformance.md). |
| `structural-match` | same element tree; only numeric coordinate diffs above tolerance. |
| `diverged` | a structural difference (missing/extra node, wrong tag, text mismatch). |
| `errored` | the port threw (e.g. unported attribute, parser gap) — message captured. |
| `timeout` | non-erroring, but ran past `max(FLOOR, 3× native, 3× recorded port cost)` — a true runaway, not merely slow. |
| `oracle-error` | the native oracle failed to render — excluded from port scoring. |

### `timeout` means runaway, not slow

The floor is **one hour** across all five walkers, env-overridable. A tight
budget does not fail safe — it *fabricates* verdicts, and a `timeout` row is
invisible to `attribute-divergence.ts` (which selects only `diverged`), so a
phantom timeout silently removes a graph from attribution forever. Four such
rows existed under an old 90s cap; re-run with real budgets, `2108` turned out
to be **conformant** on both circo and twopi. The cap had been concealing a
pass, not guarding against a failure.

Timings are **active** ms from the monotonic clock, not wall-clock, and every
walker holds an idle-sleep assertion for its duration
([`keep-awake.ts`](./keep-awake.ts)). Sleep does not break the timeout — libuv's
timers pause too — but it inflates any wall-clock number recorded. When wall
exceeds active by >5% the row also carries `portWallMs`/`oracleWallMs`; the
field's presence *is* the signal that the row was sleep-inflated.

### Engine exclusions — no verdict at all

Three mechanisms look similar and are not:

| mechanism | effect |
|---|---|
| `corpus-manifest.json` `status: quarantined` | **global** — the id is dropped from every track |
| `accepted-divergences-*.json` | the id **is** walked; a real divergence is recorded and forgiven with a documented cause |
| [`engine-exclusions.json`](./engine-exclusions.json) | the id is not walked on **one engine**, because that engine cannot meaningfully exercise it — so it gets **no verdict** |

An exclusion is more dangerous than an acceptance: a bad acceptance forgives a
known difference, a bad exclusion means nobody ever looks. Add an entry only when
**all three** hold:

1. **Structurally degenerate** for that engine — its algorithm provably cannot
   engage. A mechanism, not an observation.
2. **Expensive** — skipping it actually buys something (say >5 min).
3. **Covered elsewhere** — the same code path is verified on a cheaper track.

Explicitly *not* a criterion: **"the port is slow here."** A high port/oracle
ratio is what a real performance defect looks like, so excluding on slowness
would suppress the findings this corpus exists to surface. Ratio disparity across
engines may *nominate* a candidate for review; it must never excuse one by itself.

Current entries render in [`PARITY.md`](./PARITY.md) under **Engine exclusions**,
so an exclusion is never silent. There are three. `2222` (28,303 nodes, zero
edges) is excluded on neato, fdp, sfdp, circo and twopi — with no edges every node is its own
component, so they all collapse into the shared component packer and their own
algorithms never run. All four measured oracle outputs are byte-identical, and
`dot` covers the graph conformantly in 6s. `2783` and `2784` are excluded on the
same five engines: they have no edges either, and one node 3e16 pt tall makes the
packer mark 2 billion cells. Native needs minutes and about 65 GB for that, and
the port reaches V8's `Map` limit (known divergence A10).

The survey isolates every port render in a **spawned subprocess with a timeout**
(AD-2): the port has no CLI and some inputs trigger synchronous infinite loops
that cannot be interrupted in-process. One bad input can never abort the survey
— it is recorded and the survey continues, exiting 0 even when inputs diverge
(divergence is data; only a harness fault — missing oracle, unreadable manifest
— exits nonzero).
