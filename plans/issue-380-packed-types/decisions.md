<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions: issue #380

## Auto-confirmed (unattended)

Planned by `/plan-mission --unattended next --branch chore/issue-queue` on
2026-12-15. `next` resolved to #380: no open `queue:planned` issue, and #380 is
the lowest-numbered open `queue:ready` issue, with no "Blocked by" references.
Nobody confirmed the decisions below. Each one names the options it rejected
and the evidence, so the maintainer can audit it.

### AD-1: `build:types` copies the generated `dot.d.ts` into `dist/parser/`

- **Decision:** `build:types` becomes `tsc -p tsconfig.build.json && cp
  src/parser/dot.d.ts dist/parser/dot.d.ts`. A `//5` comment in
  `tsconfig.build.json` says why: tsc does not copy `.d.ts` inputs, and
  `dist/errors.d.ts` imports this one. `src/` is not edited.
- **Why:** it is the smallest change that makes the shipped import resolve.
  `GvExpectation` keeps peggy's exact union, so the type cannot drift from the
  parser it describes. `build` runs `prebuild` (`parser:regen`) first, so the
  file always exists when `build:types` runs. Evidence: planning copied the
  file into a packed tarball, and the issue's repro and a typed
  `GvExpectation` assignment then compiled with `skipLibCheck: false`.
- **What else ships:** the copied file also declares `parse`, `SyntaxError`
  and `StartRules` for a `dist/parser/dot.js` that does not exist. The
  `exports` map (`package.json`) allows no deep import, so no consumer can
  reach them. The tarball already ships `src/parser/dot.d.ts` through
  `"files": ["src"]`.
- **Rejected:**
  - A hand-written `Expectation` union in a new `src/` module, imported by
    `errors.ts`. It duplicates five peggy interfaces and needs a two-way
    assignability check against the generated types to catch drift on a
    peggy upgrade. It also edits `src/` for a packaging defect.
  - Pointing `errors.ts` at `../src/parser/dot.js` from `dist/`. That ties the
    published types to the shipped `src/` layout, and breaks the `rootDir`
    build.
  - Making peggy emit TypeScript. Peggy 5 emits JavaScript plus `--dts`. It
    has no TS output format.

### AD-2: the check packs, extracts, and compiles a scratch consumer, offline

- **Decision:** `test/tools/packed-types-check.sh`, run as `npm run
  check:packed-types` after `npm run build`. It runs `npm pack` into a temp
  dir, then extracts the tarball to `<tmp>/consumer/node_modules/@knowvah/
  dot-engine`, with no `npm install` and no network. It writes a consumer
  `package.json` (`"type": "module"`) and a `tsconfig.json` (`strict`,
  `module: nodenext`, `target: es2024`, `lib: [es2024, dom]`, `skipLibCheck:
  false`, `noEmit`, `types: []`). It runs the repo's `node_modules/.bin/tsc`.
  The consumer imports the three `exports` entries (`.`, `./api`, `./render`),
  calls `parse('graph{}')`, assigns a valid `GvExpectation`, and has a
  `// @ts-expect-error` on an invalid one. That guard fails if `GvExpectation`
  degrades to `any`.
- **Why:** the issue's "done when" is a project that installs the packed
  package. A packed tarball is exactly what npm publishes. Extracting the
  tarball avoids network and registry auth, which matters because `.npmrc`
  maps `@knowvah` to GitHub Packages. `types: []` keeps the consumer from
  picking up an ambient `@types/node`, so a hidden Node-type dependency would
  show up. Evidence: the prototype in `harness/` is red on the base with
  TS2307 and TS2578, and green with the copy.
- **Not a vitest test:** it needs a full build and pack, which `npm test`
  does not do (CI runs `coverage`, not `build`). The red/green evidence is the
  script itself, run on the base and the head (T1, T2).
- **Rejected:** `npm install <tgz>` into the consumer. It is slower, can touch
  the network, and needs the scope mapping. `@arethetypeswrong/cli` (`attw`)
  is a new dev dependency, and it checks resolution, not
  `skipLibCheck: false` compilation of the import graph.

### AD-3: run it in the CI `ci` job and in `publish:check`, not in `release.yml`

- **Decision:** in `.github/workflows/ci.yml`, job `ci`, add `npm run build`
  and `npm run check:packed-types` after `npm run typecheck`. Add it to
  `publish:check` (`typecheck && build && check:packed-types && pack
  --dry-run`), and update the one-line description in `PUBLISHING.md:29`.
- **Why:** CI runs on every PR to `main` and on every push to `main`, which is
  what gates a release. `publish:check` is the documented manual pre-publish
  check, and this defect is a publish defect.
- **Rejected:** a step in `release.yml`. That workflow is pinned to the npm
  trusted publisher, and its own comment says to keep it stable. CI already
  gates its input. Changing `prepublishOnly`, which semantic-release runs, was
  also rejected: a release-pipeline change the issue does not ask for.

## Operational readiness

- **Observability:** N/A. No runtime code changes. The CI step's failure
  output is the tsc error list.
- **Rollback:** Reversible: revert the commit. Nothing persists.
- **Scalability:** N/A. CI cost is one esbuild + tsc declaration build plus
  one pack, about 30 s at planning.
- **Failure modes:** (1) a future generated `.d.ts` is imported from `dist`
  but not shipped: the check fails in CI with TS2307 naming the file; (2)
  `GvExpectation` loses its type: the TS2578 guard fails.
- **Backwards compatibility:** no API shape change. Consumers who used
  `skipLibCheck: true` now see `GvExpectation` as a real union where it was
  `any`. That is the intended fix, not a break.

## Baseline

At `512c9755` on 2026-12-15: `npm run typecheck` exit 0; `npm test` 709 files,
18404 tests passed. Prototype check: red (TS2307 in `dist/errors.d.ts:11`,
TS2578 in the consumer).
