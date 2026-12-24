<!-- SPDX-License-Identifier: EPL-2.0 -->

# T3: export the 19 types and turn the checks on

## Task

**Red first.** Edit the tests, run them, and journal the failures:

1. `test/docs/api-typedoc.test.ts`: `'--validation.notExported', 'false'`
   becomes `'--validation.notExported'`. Update the header comment and the
   `describe`/`it` names (it now also covers unexported types). Expect 20
   warnings.
2. `test/docs/api-exports.test.ts`: a test with the 19 names per entry
   ([AD-3](../decisions.md#ad-3-each-type-is-exported-where-its-user-is)'s
   table). `publicExports(ROOT)` must hold each at its entry, and the `/api`
   and `/render` ones at the root too. Expect all to be missing.

**Green:**

3. Add the exports as AD-3 places them, all with `export type`.
   - `src/errors.ts` re-exports `Expectation` from `./parser/dot.js`;
     `src/index.ts` exports it in a statement of its own with the comment
     ([AD-4](../decisions.md#ad-4-comments-go-on-interface-members-and-the-export-statement)).
   - `src/render/xdot-public.ts` passes the seven `Xdot*` types on, as it does
     for `Xdot`, `XdotOp` and `XdotColor`; `src/xdot/index.ts` too if it needs
     them.
   - `src/api/index.ts`'s header says only the opaque `Graph` type is
     surfaced. Correct it: more types are, and still no class as a value.
4. `typedoc.json`: add the [exclusion list](#exclusion-list). The reason goes
   in the test's header comment, with T4's issue number once it exists.
5. `test/docs/api-signatures.test.ts`: every `INTERNAL_TYPES` name is now a
   public export, and importing it twice is TS2300. Delete the map, its
   comment and its use in `preamble`, and drop it from the 'compiles the
   preamble' message.
6. `test/tools/packed-types-check.sh`: have the consumer import the 19 types
   by name from the entries in AD-3's table and use each once, so the packed
   `.d.ts` files are proven to resolve. Run `npm run build` and
   `npm run check:packed-types`.

## Exclusion list

`intentionallyNotExported`, exactly these 21. The prototype gave no warning
with them, for either a missing or an unused entry:

```json
[
  "src/parser/dot.d.ts:AnyExpectation",
  "src/parser/dot.d.ts:ClassExpectation",
  "src/parser/dot.d.ts:EndExpectation",
  "src/parser/dot.d.ts:LiteralExpectation",
  "src/parser/dot.d.ts:OtherExpectation",
  "src/model/attr-map.ts:AttrMap",
  "src/model/edgeInfo.ts:EdgeInfo",
  "src/model/nodeInfo.ts:NodeInfo",
  "src/model/geom.ts:Box",
  "src/model/geom.ts:Point",
  "src/model/layoutParams.ts:LayoutParams",
  "src/model/layoutParams.ts:FontnameKind",
  "src/model/rankEntry.ts:RankTable",
  "src/xdot/types.ts:XdotColorStop",
  "src/xdot/types.ts:XdotPoint",
  "src/xdot/types.ts:XdotAlign",
  "src/gvc/job.ts:RenderJob",
  "src/gvc/context.ts:LabelType",
  "src/common/types.ts:TextlabelT",
  "src/common/emit-types.ts:TextSpan",
  "src/debug.ts:DebugRecord"
]
```

If typedoc reports another type, diagnose why the tree differs from planning
before adding it.

## Read-set

`src/index.ts:130-199`, `src/api/index.ts`, `src/render/index.ts`,
`src/render/xdot-public.ts:33-54`, `src/xdot/index.ts`, `src/errors.ts:1-20`,
`src/entry.test.ts:36-60`, the three tests above, `typedoc.json`.

## Write-set

`src/index.ts`, `src/errors.ts`, `src/api/index.ts`, `src/render/index.ts`,
`src/render/xdot-public.ts`, `src/xdot/index.ts`, `typedoc.json`,
`test/docs/api-typedoc.test.ts`, `test/docs/api-exports.test.ts`,
`test/docs/api-signatures.test.ts`, `test/tools/packed-types-check.sh`.
Also T1's and T2's files, for a comment or a name the checks show was missed.

## Acceptance criteria

- Given the head, when typedoc runs with `notExported`, `notDocumented` and
  warnings as errors, then it exits 0 with no warning.
- Given `typedoc.json` without one list entry, when the typedoc test runs,
  then it fails and names that type (try one, journal it, restore it).
- Given a packed tarball, when the consumer imports the 19 types with
  `skipLibCheck: false`, then it compiles.
- Given `src/entry.test.ts` unchanged, when it runs, then the runtime export
  lists still match exactly.
- Given base and head bundles, when their sha256 are compared, then all three
  are equal.

**Quality bar:** gates 1 and 2, and `npm run check:packed-types`.
**Observability:** N/A — no new observable operations.
**Rollback:** Reversible until released, then a major version to remove.
**Commit:** `feat(T3): export the types the public api names`
