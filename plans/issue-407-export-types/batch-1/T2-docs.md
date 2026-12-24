<!-- SPDX-License-Identifier: EPL-2.0 -->

# T2: name the 19 types in the API guide

## Context

`test/docs/api-exports.test.ts` requires every exported name to appear in a
code span or fence of `api.md` or `types.md`. After T3, six of the 19 would
fail or pass only by luck: `Expectation`, `AttrKind`, `GraphInfo`, `IdMap` and
`DotEngineErrorOptions` appear nowhere, and `GraphKind` only in passing. The
rest appear in signatures but are never introduced.

## Task

Prose and tables only. Add, change or remove no fence, `graphviz` fence
included ([AD-5](../decisions.md#ad-5-docs-change-in-prose-and-tables-only)).

1. `types.md`: introduce each of the 19 near the type that uses it, with one
   line on what it is and which entry exports it. A table per group is enough:
   - after `Graph`: `Node`, `Edge`, `GraphInfo`, `GraphKind`, `AttrKind`,
     `IdMap`. Say these are exported so code can name them; they are types
     only, mirror cgraph and carry layout state, and `readGraph` is still the
     way to read a graph and `createGraph` the way to build one.
   - after `XdotColor`: the seven `Xdot*` payload types, with their fields.
   - the root section: `LayoutEngine`, `RendererPlugin`, `DebugOptions`
     (for `GvcContext`), `SvgParserLike` (for `RenderSvgIntoOptions.domParser`).
   - the errors section: `Expectation` (`GvExpectation` is an alias of it) and
     `DotEngineErrorOptions`.
2. `types.md`: the `Graph` entry still says "opaque". Keep the advice not to
   inspect it; make the wording true now that its field types can be named.
3. `api.md`: in `addEdge`, `Graph`, `GvcContext`, `renderSvgInto` and the
   errors entry, say which types can be imported, linking to `types.md`. In
   `addEdge`, "the internal `Node`/`Edge` references" needs the same fix.
4. Do not promise or deny that the fields are stable: the ruling does not say
   ([AD-6](../decisions.md#ad-6-adr-0007-gets-a-dated-amendment)).
5. Leave locale pages and every `sourceHash` alone (#406 covers translation).

## Read-set

`docs-site/guide/types.md:1-40,405-475,540-625`,
`docs-site/guide/api.md:104-135,225-345,405-416`, and
`docs-site/guide/xdot-drawops.md:55-92` (its "Key types" fence).

## Write-set

`docs-site/guide/api.md`, `docs-site/guide/types.md`.

## Acceptance criteria

- Given the two pages, when each of the 19 names is searched as a whole word
  in code spans, then each is found with a description.
- Given `git diff <base> -- docs-site`, when read, then no fence changes and
  no locale page changes.
- Given `npx vitest run test/docs`, when it runs, then it exits 0
  (`CHECKED_FENCES` unchanged: 16 and 33).

**Quality bar:** gates 1 and 2.
**Observability:** N/A — no new observable operations.
**Rollback:** Reversible.
**Commit:** `docs(T2): introduce the types the public api names`
