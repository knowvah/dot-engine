<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions: issue #407

## Ruling (maintainer, on #407, 2026-12-18)

> Export the types.

"The types" are the 19 in the issue's table. Nothing below reopens that.

## Auto-confirmed (unattended)

### AD-1: export exactly the 19, as types only

- **Decision:** every new export uses `export type`. `Node`, `Edge` and
  `IdMap` are classes; exported this way a caller can name them but not
  construct them. No new runtime name appears (`src/entry.test.ts` lists the
  runtime names and must stay unchanged).
- **Evidence:** a planning prototype with the 19 exports compiled, and its
  three bundles had the same sha256 as the base.
- **Rejected:** exporting the classes as values (adds runtime API nobody
  asked for); wrapping them in new facade interfaces (not what was ruled).

### AD-2: the next layer stays unexported and is listed by name

- **Fact:** typedoc now reports 20 types, not 19. The 20th is `AttrMap`
  (827b98f9, after the issue was written). Exporting all 20 makes typedoc
  report 20 more, then 10, then 17: 67 in total, down to engine records such
  as `FdpDndata` and `CircoNData`.
- **Decision:** `typedoc.json` gets `intentionallyNotExported` with the 21
  types the 19 refer to directly (list in
  [T3](batch-1/T3-exports.md#exclusion-list)). `AttrMap` is one: it is not in
  the ruling, and its source comment says no entry exports it. T4 files one
  `needs-ruling` issue for all 48 (67 less 19).
- **Why:** the ruling covers the issue's table. The issue also says the check
  goes on "once the types are exported or explicitly excluded". Adding an
  export later breaks nobody; removing one needs a major version.
- **Self-checking:** typedoc 0.28.20 warns about an entry in the list that is
  no longer needed (`validateExports`, `dist/index.js`), so the list cannot
  go stale. Entries are `path:Name`, so `Point` or `Box` elsewhere is not
  excused by accident.
- **Rejected:** exporting all 67 (publishes engine internals without a
  ruling); leaving `notExported` off (the next unexported type goes unseen).

### AD-3: each type is exported where its user is

| Entry file | Types |
|---|---|
| `src/api/index.ts` (root gets them by `export *`) | `Node`, `Edge`, `GraphInfo`, `GraphKind`, `AttrKind`, `IdMap` |
| `src/render/index.ts` (root gets them by `export *`) | `XdotRect`, `XdotPolyline`, `XdotText`, `XdotFont`, `XdotImage`, `XdotLinearGrad`, `XdotRadialGrad` |
| `src/index.ts` only | `DotEngineErrorOptions`, `Expectation`, `DebugOptions`, `LayoutEngine`, `RendererPlugin`, `SvgParserLike` |

- **Why:** `Graph` is exported from `/api`, `XdotOp` from `/render`, and
  `GvcContext`, `DotEngineError` and `RenderSvgIntoOptions` from the root only.
- **Rejected:** root only. A caller of `/api` would import `Graph` and `Node`
  from different entries.

### AD-4: comments go on interface members and the export statement

- **Decision:** the 41 missing comments are all on interfaces, so esbuild
  drops them and the bundles stay equal. `Expectation` is declared in the
  generated, uncommitted `src/parser/dot.d.ts`, so its comment goes on its own
  export statement in `src/index.ts`:

  ```ts
  /** What the parser expected at the error position. … */
  export type { Expectation } from './errors.js';
  ```

- **Evidence (prototype):** typedoc takes the comment from there. It ignores a
  comment on a specifier inside a shared `export type { … }` list. A
  documented alias in `errors.ts` makes typedoc report peggy's own
  `Expectation` as unexported instead.

### AD-5: docs change in prose and tables only

- **Decision:** `api.md` and `types.md` name the 19 types in prose and tables.
  No fence is added, changed or removed.
- **Why:** translation-lint compares fences, and only fences, with every
  locale's copy. A fence edit means touching 23 locale pages; a prose edit
  means none. Those pages are already stale under #406.
- **Rejected:** a shape fence per type. The typedoc reference has the fields.

### AD-6: ADR-0007 gets a dated amendment

- **Conflict:** ADR-0007 (accepted 2026-12-13) says "The model classes stay
  private" and rejects publishing `Graph`, `Node` and `Edge` because that
  "would freeze the port's internals". The #407 ruling is later and its table
  names `Node`, `Edge` and `GraphInfo`, so the ruling governs.
- **Decision:** T4 adds an amendment that states the ruling, what is now
  public (types, no constructors), and that `readGraph` stays the supported
  way to read a graph. The original text is not edited.
- **For the maintainer:** the ruling says nothing about whether a field
  change on these types is a breaking change. The amendment must not invent
  an answer; T4 puts the question in the `needs-ruling` issue.

### AD-7: equal bundles stand in for the smoke bytediff

- **Decision:** the queue rules ask for a bytediff when `src/` changes. If the
  sha256 of `dist/index.js`, `dist/api.js` and `dist/render.js` match the
  base, no output can differ, so the bytediff is not run (as in #386). If any
  differs, run it.

## Operational readiness

- **Observability:** N/A. No runtime change.
- **Rollback:** Reversible until a release carries it; after that, removing an
  export needs a major version. The maintainer's ruling accepts that.
- **Scale, on-call:** N/A.
- **Compatibility:** additive, a minor release (`feat`). A consumer's
  own `Node` or `Edge` is unaffected: the new names arrive only by import.

## Baseline (planning, base `15141d3d`)

- `npm run typecheck`: exit 0. `npm test`: exit 0, 721 files, 18823 tests.
- typedoc `notExported`: 20 warnings. `notDocumented`: 0.
