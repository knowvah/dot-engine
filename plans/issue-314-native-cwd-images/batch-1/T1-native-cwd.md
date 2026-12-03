# T1: run native from the corpus root and salt its caches

**Agent:** inline. **Depends on:** none.
**Commit:** `test(corpus): run native from the corpus root and salt its caches`.

## Context

Native resolves a relative image name against its working directory. Every
spawn below passes no `cwd`, so native inherits the repository root, and the
image files under `tests/` are never found
([planning](../harness/planning.md#native-output-by-working-directory-svg-carried)).
AD-1 sets the working directory to the corpus root. AD-4 adds a salt so that
caches written under the old invocation are not reused.

## Task

1. **cwd.** Give every native render of a corpus input `cwd: <corpus root>`,
   where the corpus root is the root the script joins the input path to (its
   `ROOT`/`CORPUS`, i.e. `process.env.CORPUS_ROOT ?? ORACLE_CORPUS_ROOT`;
   `carried-selfcheck.ts` uses `ORACLE_CORPUS_ROOT`). Keep the input path
   absolute. Port spawns keep their current `cwd` (`engine-walk.ts:503` and
   `attribute-divergence.ts:399` need `REPO` for `npx tsx`). Several files share
   one `spawnCapture` between native and port, so the native call must pass
   the `cwd` and the port call must not.

   | File | Native call sites |
   |---|---|
   | `test/corpus/survey.ts` | `spawnCapture` `:314-320`, native at `:395` |
   | `test/corpus/dot-walk.ts` | `spawnCapture` `:191`, native `:282` |
   | `test/corpus/json-walk.ts` | `:181` / native `:265`; `spawnSync` `:284` |
   | `test/corpus/map-walk.ts` | `:184` / native `:285` |
   | `test/corpus/plain-walk.ts` | `:176` / native `:267` |
   | `test/corpus/xdot-walk.ts` | `:115` / native `:194` |
   | `test/corpus/format-walk.ts` | `:88` / native `:135` |
   | `test/corpus/engine-walk.ts` | `execFileSync` `:347`, `:386` |
   | `test/corpus/attribute-divergence.ts` | `spawnSync` `:306` |
   | `test/corpus/carried-selfcheck.ts` | `spawnSync` `:93` |
   | `test/corpus/oracle-error-classifier.ts` | `execFileSync` `:138` |
   | `test/corpus/probe-fixture.ts` | `execFileSync` `:33` |
   | `test/corpus/zz-rebucket-tmp.ts` | `execFileSync` `:32` |
   | `test/corpus/capture-native.mjs` | `spawn` `:38` |
   | `test/corpus/bench.mjs` | `spawn` `:118` |

   `dot -V` calls and `oracle-env.ts`'s stdin preflight read no file. Leave
   them as they are.

2. **Salt (AD-4).** In `test/corpus/oracle-env.ts` export
   `NATIVE_INVOCATION = 'cwd-corpus-root'` and make `oracleCacheRoot` return
   `<base>/dot-engine/oracle/<NATIVE_INVOCATION>/<kind>/<sig>`. Document why
   in its comment: the native output depends on the working directory, and
   #314 changed it. Update the comments that tell readers which directory
   to delete (`oracle-env.ts:66-70` and any in `test/corpus/README.md`). Grep
   `test/` for cache roots built without `oracleCacheRoot` (for example
   `'.cache'`, `dot-engine/oracle`). If one exists for native output, route it
   through `oracleCacheRoot`, or journal why it cannot hold a cwd-dependent
   render.
3. **Fitness test** `test/corpus/native-cwd.test.ts`. It scans
   `test/corpus/*.{ts,mjs}`, excluding `*.test.ts`. It fails when a call that
   spawns the native binary (first argument `DOT_BIN`, `dotBin`, `o.dotBin`,
   `ORACLE_DOT_BIN`, or a `spawnCapture` whose command is one of those) carries
   no `cwd`, with exemptions only for `-V` and the stdin preflight. Name the
   offending `file:line` in the failure. Follow the style of
   `test/corpus/gvbindir-defaults.test.ts`, which already scans sources the
   same way.
4. `test/corpus/README.md`: one short section, "Native working directory":
   native runs from the corpus root, as upstream's test suite does, and why
   (#314).

## Write-set

`test/corpus/oracle-env.ts`, `test/corpus/oracle-env.test.ts`, the 15 files in
the table, `test/corpus/native-cwd.test.ts`, `test/corpus/README.md`.

## Read-set

`test/corpus/oracle-env.ts:20-200`, `test/corpus/oracle-env.test.ts:30-115`,
`test/corpus/gvbindir-defaults.test.ts`, the call sites in the table,
[decisions.md#ad-1](../decisions.md), [#ad-4](../decisions.md).

## Acceptance criteria

- Given `oracleCacheRoot('oracle', 's1', {}, '/home/u')`, when called, then it
  returns `/home/u/.cache/dot-engine/oracle/cwd-corpus-root/oracle/s1`; and
  `oracleFailureFile`/`oracleDrawFile` paths contain the same segment.
- Given the committed sources, when `native-cwd.test.ts` runs, then it passes.
  Given a copy of one call site with its `cwd` removed (the test's own
  fixture string), then the scanner reports it with its line.
- Given `survey.ts`'s port render, when it spawns `render-one.ts`, then no
  `cwd` is passed (the worker still resolves through the repo).
- Given native run as `survey.ts` now runs it, when rendering `2821_0`, then
  stdout contains `</svg>` (spot check, journal the byte count; planning: 1521).

## Quality bar

Gates 1, 2 and 4 green before committing. Behaviour for inputs that name no
file is unchanged (T4 checks the smoke ids).

**Observability:** N/A, no new observable operations.
**Rollback:** Reversible (revert; the old cache directory is ignored, not
deleted).
