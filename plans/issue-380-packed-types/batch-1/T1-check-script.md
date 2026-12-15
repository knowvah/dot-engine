# T1: the packed-package consumer check (red)

## Context

Decision [AD-2](../decisions.md#ad-2-the-check-packs-extracts-and-compiles-a-scratch-consumer-offline).
Planning's prototype is [harness/packed-types-check.proto.sh](../harness/packed-types-check.proto.sh):
start from it. It takes the repo root from `$REPO`; the real script derives it
from its own path (`test/tools/` → two levels up). Precedent for repo shell
tools: `test/tools/codeql-gate.sh`, `test/golden/gates.sh`.

## Task (TDD: this task is the red step)

1. Create `test/tools/packed-types-check.sh` (`#!/usr/bin/env bash`, the
   `# SPDX-License-Identifier: EPL-2.0` line, `set -euo pipefail`, and a header
   comment: what it checks, that it needs `npm run build` first, and #380).
   - Fail with a clear message when `dist/index.d.ts` or `dist/index.js` is
     missing ("run `npm run build` first").
   - `npm pack --silent --pack-destination "$WORK"`, then extract to
     `$WORK/consumer/node_modules/@knowvah/dot-engine`.
   - Write the consumer `package.json`, `tsconfig.json` and `consumer.ts` as
     AD-2 says. Keep the `// @ts-expect-error` guard on an invalid
     `GvExpectation` (`{ type: 'not-a-kind' }`).
   - Run `"$ROOT/node_modules/.bin/tsc" -p tsconfig.json` in the consumer
     directory. Print one success line. Clean up the temp dir on exit with
     `trap`.
   - Write no file in the repo. `npm pack` writes only to `--pack-destination`.
2. Add `"check:packed-types": "bash test/tools/packed-types-check.sh"` to
   `package.json` `scripts`, after `build:types`.
3. `npm run build`, then `npm run check:packed-types`. It must fail with
   TS2307 at `node_modules/@knowvah/dot-engine/dist/errors.d.ts(11,34)` and
   TS2578 (unused `@ts-expect-error`) in `consumer.ts`. Journal the output.
   Any other error is stop 4.
4. Run gates 1 and 2. Commit `test(T1): add a packed-package type check`.

## Write-set

`test/tools/packed-types-check.sh` (create), `package.json` (`scripts`: one
line).

## Read-set

`harness/packed-types-check.proto.sh`, `package.json` (`files`, `exports`,
`scripts`), `test/tools/codeql-gate.sh:1-20` (header style).

## Interface contracts

Output consumed by T2 and T3: `npm run check:packed-types`, which exits 0 when
the packed package's types compile and non-zero otherwise, and needs a prior
`npm run build`.

## Acceptance criteria

- Given a base build (`512c9755`), when `npm run check:packed-types` runs, then
  it exits non-zero with TS2307 for `./parser/dot.js` and TS2578 in the
  consumer.
- Given no `dist/` build, when the script runs, then it exits non-zero with a
  message to run `npm run build`.
- Given any run, when it finishes, then `git status --short` shows no new
  file (`dist/` and `*.tgz` are ignored, and the tarball is in a temp dir).

## Quality bar

`bash -n` clean. If `shellcheck` is installed, it is clean too. Quote every
path.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (revert the commit).
