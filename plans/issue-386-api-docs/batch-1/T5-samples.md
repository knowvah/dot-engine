<!-- SPDX-License-Identifier: EPL-2.0 -->

# T5: sample check, and the failing samples

## Context

Decision [AD-3](../decisions.md#ad-3-samples-type-check-as-modules-with-prose-markers-for-exceptions).
Prototype: [../harness/samples.proto.mjs](../harness/samples.proto.mjs). At
the base, 42 of 104 `ts` fences in `README.md` and the English guide import
the package, and 8 fail (base line numbers; T2–T4 shift them):

| Fence | Error | Planned fix |
|---|---|---|
| `api.md:384` | `fetchLogoBytesSync` undeclared | prelude `declare function fetchLogoBytesSync(): Uint8Array;` |
| `browser.md:79` | `dot` undeclared | prelude `declare const dot: string;` |
| `browser.md:127` | `self.fonts` (Worker globals) | skip: "Worker script; needs the webworker lib, which conflicts with dom" |
| `build-a-graph.md:109` | `render` imported twice | fix the fence (one import line), then mirror |
| `images.md:157` | `g` undeclared | prelude with `import type { Graph }` and `declare const g: Graph;` |
| `recipes.md:58` | `g` undeclared | same prelude |
| `text-measurement.md:39` | `canvas` not installed | skip: "needs the optional peer `canvas`" |
| `xdot-drawops.md:15` | `setFillColor` undeclared | prelude declaring the backend calls it uses |

T3's new recipe must also pass.

## Task (TDD)

1. Write `test/docs/api-samples.test.ts` per AD-3. It gets one `it` per
   checked fence (label `<file>:<line>`) and one test that every `skip`
   marker has a reason. All fences go in one `compileVirtual` program, and
   its diagnostics are grouped by fence. Timeout 60 s.
2. Red run in `$TMPDIR/base386`. Expect the 8 above, and journal them. If the
   count differs, diagnose why: a lib or options difference from the
   prototype, or a sample that changed in T2–T4.
3. Apply the fixes. Markers go on the English page only, on the line just
   before the fence. A fence-body fix is mirrored with `mirror-fences.mjs
   <base>`.
4. Translation-lint, the T2/T4 tests, and the new test. Gates 1 and 2.
   Commit `test(T5): type-check the samples that import the package`.

## Write-set

`test/docs/api-samples.test.ts` (create), `README.md`,
`docs-site/guide/{api,browser,build-a-graph,images,recipes,text-measurement,xdot-drawops}.md`,
the locale copies of `build-a-graph.md` (fences only, by the tool), and any
other locale page a fence fix reaches.

## Read-set

The fences listed above, `test/helpers/api-docs.ts`.

## Acceptance criteria

- Given the base pages, when the test runs, then it fails on the 8 fences.
- Given a sample that calls `render(g)` with no format, when the test runs,
  then it fails naming the file and line (try it, journal it, revert it).
- Given a `<!-- ts-check: skip -->` with no reason, when the test runs, then
  it fails.
- Given the head, when all docs tests run, then all pass.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (revert the commit).
