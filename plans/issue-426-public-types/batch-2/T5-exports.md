<!-- SPDX-License-Identifier: EPL-2.0 -->

# T5: export the 48 types and tighten the checks

## Task

**Red first.** Edit the tests, run them, and journal the failures:

1. `test/docs/api-exports.test.ts`: add the 48 to `API_TYPES`, `RENDER_TYPES` and
   `ROOT_TYPES` per
   [AD-1](../decisions.md#ad-1-where-each-of-the-48-is-exported). Its comment says
   none is a runtime export: except the six enums now.
2. `src/entry.test.ts`: add the six enums to `ROOT_EXPORTS`, and a test that
   their members equal the numbers of `lib/gvc/gvcjob.h`.
3. `typedoc.json`: delete `intentionallyNotExported`. Update the header comment and
   `REMEDY` in `test/docs/api-typedoc.test.ts`: no list any more, export the type.

**Green:**

4. Add the exports. `src/render/xdot-public.ts` passes the three `Xdot*` types on;
   `src/errors.ts` the parser types, as it does `Expectation`. The enums use a
   plain `export { … }`.
5. `ClassParts` gets its own commented export statement, and `typedoc.json` gets
   `intentionallyNotDocumented` with the 11 generated members
   ([AD-6](../decisions.md#ad-6-comments-and-the-generated-parser-types)):

   ```json
   [
     "index.LiteralExpectation.type", "index.LiteralExpectation.text",
     "index.LiteralExpectation.ignoreCase", "index.AnyExpectation.type",
     "index.ClassExpectation.type", "index.ClassExpectation.parts",
     "index.ClassExpectation.inverted", "index.ClassExpectation.ignoreCase",
     "index.EndExpectation.type", "index.OtherExpectation.type",
     "index.OtherExpectation.description"
   ]
   ```

6. `src/api/index.ts`'s header says its members use types that no entry exports,
   with #426. Correct it.
7. `test/tools/packed-types-check.sh`: the consumer imports the 48 by name from
   their entries, checks each for `any` as it does the 19, compares
   `job.obj.pen === PenType.None`, and compiles a second time with
   `isolatedModules: true`. It also runs the packed `index.js` and checks
   `PenType.Solid === 3`. Then `npm run build` and `npm run check:packed-types`.

## Read-set

`src/index.ts:134-200`, `src/api/index.ts`, `src/render/index.ts`,
`src/render/xdot-public.ts:30-60`, `src/errors.ts:1-30`,
`src/entry.test.ts:20-66`, the two docs tests, `typedoc.json`,
`~/git/sseely/graphviz-carried-1613/lib/gvc/gvcjob.h` (the six enums).

## Write-set

`src/index.ts`, `src/errors.ts`, `src/api/index.ts`, `src/render/index.ts`,
`src/render/xdot-public.ts`, `src/xdot/index.ts`, `src/entry.test.ts`,
`typedoc.json`, `test/docs/api-exports.test.ts`, `test/docs/api-typedoc.test.ts`,
`test/tools/packed-types-check.sh`. Also T2's to T4's files, for a comment or a
name the checks show was missed.

## Acceptance criteria

- Given the head, when typedoc runs as `api-typedoc.test.ts` runs it, then it exits
  0 with no warning.
- Given one of the 48 exports removed, when that test runs, then it fails and names
  the type (try `RenderJob`, journal it, restore it).
- Given the packed tarball, when the consumer compiles with `isolatedModules` on
  and off, then both exit 0. Given `PenType` as a `const enum` again, then the
  first fails (try it, journal it, restore it).
- Given `src/entry.test.ts`, when it runs, then the root has exactly six more
  runtime names, and `/api` and `/render` have none.

**Quality bar:** gates 1 and 2, and `npm run check:packed-types`.
**Observability:** N/A — no new observable operations.
**Rollback:** Reversible until released, then a major version to remove.
**Commit:** `feat(T5): export the types the public types refer to`
