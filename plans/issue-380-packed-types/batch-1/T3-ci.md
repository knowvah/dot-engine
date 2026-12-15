# T3: run the check in CI and in `publish:check`

## Context

Decision [AD-3](../decisions.md#ad-3-run-it-in-the-ci-ci-job-and-in-publishcheck-not-in-releaseyml).
`.github/workflows/ci.yml`, job `ci`: `npm ci`, `npm run typecheck`,
`npm run coverage`, and the artifact upload. `release.yml` is out of scope.
`PUBLISHING.md:29` describes `publish:check` as "typecheck + build + `npm pack
--dry-run`".

## Task

1. `ci.yml`, job `ci`: after `- run: npm run typecheck`, add
   `- run: npm run build` and `- run: npm run check:packed-types`. Add a
   two-line comment: the published `.d.ts` must compile for a
   `skipLibCheck: false` consumer (#380). Use no secrets and no expression
   interpolation in `run:`.
2. `package.json`: `"publish:check": "npm run typecheck && npm run build &&
   npm run check:packed-types && npm pack --dry-run"`.
3. `PUBLISHING.md:29`: the comment becomes "typecheck + build + packed-types
   check + `npm pack --dry-run`" (keep the column alignment).
4. Validate the YAML: `node -e` with a YAML parser if one is in
   `node_modules`, or `python3 -c 'import yaml…'` if available. Otherwise
   journal that it was checked by reading. Run `npm run publish:check`. It
   exits 0.
5. Commit `ci(T3): check the packed package's types in ci`.

## Write-set

`.github/workflows/ci.yml` (job `ci`), `package.json` (`publish:check`),
`PUBLISHING.md` (line 29).

## Read-set

`.github/workflows/ci.yml:15-40`, `PUBLISHING.md:24-35`.

## Interface contracts

Input from T1/T2: `npm run check:packed-types`, after `npm run build`.

## Acceptance criteria

- Given the edited `ci.yml`, when parsed, then job `ci` runs `typecheck`,
  `build`, `check:packed-types`, then `coverage`, in that order.
- Given the head, when `npm run publish:check` runs, then it exits 0.

## Quality bar

The workflow keeps its least-privilege `permissions`. No new job.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (revert the commit).
