<!-- SPDX-License-Identifier: EPL-2.0 -->

# T1: pin list and probe precedence

## Context

The walk's probe draws native three more times and records the count in a
machine-local cache. That cache already says `nDraws: 1` for the five ids, so a
survey keeps writing `diverged` ([decisions.md AD-1](../decisions.md#ad-1-a-committed-pin-list)).
This task adds a committed pin list that the probe reads first.

## Task

1. Measure: `bash plans/issue-391-twopi-arrows-nondeterministic/harness/measure.sh 40`
   (check `uptime` first; above 12, wait). Journal the output. Apply AD-6's rule to
   any file that shows one distinct output.
2. Red: in `oracle-nondeterminism.test.ts`, write the acceptance tests below against
   a pins object passed in by the test (not the real file).
3. Green: in `oracle-nondeterminism.ts`, add
   - `export interface OraclePin { readonly nDraws: number; readonly runs: number;
     readonly histogram: readonly number[]; readonly oracle: string;
     readonly measured: string; readonly ref: string; readonly issue: number }`
   - `export type OraclePins = Readonly<Record<string, Readonly<Record<string,
     Readonly<Record<string, OraclePin>>>>>>` (engine → format → id)
   - `export function pinnedDraws(key: OracleFailureKey, pins: OraclePins): number | null`
   - `export function loadOraclePins(): OraclePins`, which reads
     `oracle-nondeterministic.json` next to the module (via `import.meta.url`), memoised,
     and ignores the `comment` key
   - a `pins: OraclePins = loadOraclePins()` last parameter on `probeOracleDraws` and
     `classifyDivergence` (5 parameters, the hook limit). A pinned key returns
     `pin.nDraws` before `readOracleDraws`; it makes no draw and writes no record.
   Update the file's header comment to name the pin list.
4. Write `test/corpus/oracle-nondeterministic.json` with a `comment` (what it is,
   AD-1/AD-3, "remove a pin only with its A1 prose") and the five `twopi`/`xdot`
   pins from step 1: `nDraws` = distinct count, `runs` = 40 (or 100), `histogram`
   sorted descending, `oracle` = `"graphviz 16.1.3 carried"`, `measured` = the date,
   `ref` = `"known-divergences.md#a1-twopi-arrows-family"`, `issue` = 391.

## Write-set

`test/corpus/oracle-nondeterministic.json` (create),
`test/corpus/oracle-nondeterminism.ts`, `test/corpus/oracle-nondeterminism.test.ts`.

## Read-set

`test/corpus/oracle-nondeterminism.ts` (76 lines),
`test/corpus/oracle-nondeterminism.test.ts`, `test/corpus/oracle-env.ts:59-63,200-240`,
callers `test/corpus/engine-walk.ts:551-560` and `test/corpus/json-walk.ts:366-372`
(they rely on the default and need no change).

## Interface contract (consumed by T2)

- `loadOraclePins(): OraclePins` and `pinnedDraws(key, pins): number | null`.
- The file shape: `{ "comment": string, "twopi": { "xdot": { "<id>": OraclePin } } }`.

## Acceptance criteria

- Given a pin `twopi/xdot/a` with `nDraws: 3`, when `probeOracleDraws` runs with a
  draw stub, then it returns 3, the stub is called 0 times, and no draw record
  file exists under the test's `XDG_CACHE_HOME`.
- Given a recorded `nDraws: 1` for a pinned key, when probed, then it returns the
  pinned count (the pin wins over the cache).
- Given an unpinned key, when probed, then the behaviour and call count equal
  today's (the existing tests pass unchanged).
- Given a pin under `xdot`, when the same id is probed as `json`, then the pin
  does not apply.
- Given the committed file, when `loadOraclePins()` runs, then it returns
  exactly the five ids under `twopi.xdot`, each with `nDraws >= 2` and
  `runs >= nDraws`.

## Quality bar

`npm run typecheck` clean; `npx vitest run test/corpus/oracle-nondeterminism.test.ts`
green. Assertions check values, not that a function ran. No `src/` change.

## Observability

N/A: no new observable operations.

## Rollback

Reversible. Deleting the pin file's entries restores today's probe.

## Commit

`test(T1): pin native twopi arrows variation for the walk probe`
