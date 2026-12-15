# T2: attribute values read as C's text

## Context

[AD-3](../decisions.md#ad-3-attribute-values). C's `agxget` returns a value's
text; only `aghtmlstr` callers see the html flag. The port stores the flag in
the string (`HTML_STRING_MARK`, still U+0001 during this task), so every reader
that is not an `aghtmlstr` site sees the mark: v01 loses `color=<red>`,
`shape=<box>`, `width=<2>`, `style=<filled>`, `arrowhead=<dot>`,
`penwidth=<3>`, `rankdir=<LR>`; h15 prints the mark in svg `xlink:href` and
`xlink:title`.

## Task

1. `src/model/attr-map.ts`: `export class AttrMap extends Map<string, string>`,
   `get(k)` = `textOf(super.get(k))` (undefined stays undefined), `getRaw(k)` =
   `super.get(k)`. `@see lib/cgraph/attr.c:agxget` and
   `lib/cgraph/refstr.c:aghtmlstr`. Iteration, `entries`, `forEach`, `has`,
   `set` stay Map's.
2. Type `Node.attrs`, `Edge.attrs`, `Graph.attrs`, `nodeDefaults`,
   `edgeDefaults`, `nodeDefaultsSnapshot`, `graphDefaultsSnapshot` (and any other
   defaults map the parser keeps) as `AttrMap`; `SharedEmptyAttrs` extends
   `AttrMap`. Fix every construction site `tsc` reports (`new Map(...)` to
   `new AttrMap(...)`).
3. Move the `aghtmlstr` sites to `getRaw`. Today's port sites that test a value
   for the mark (grep `isHtmlValue\|htmlValueContent\|textOf(` at the base):
   `layout/dot/graph-label.ts:94`, `async/collect.ts:128`,
   `common/{nodeinit.ts:185,make-label.ts:199,edge-label-init.ts:145-214,poly-init.ts:127}`,
   `render/{json.ts:391,map.ts:102-109,agstrcanon.ts:47}`,
   `render/dot/{agwrite.ts:309,xdot-ops.ts:317,graph-dict.ts,dict-entry.ts,obj-record.ts}`,
   `api/{builder.ts,read-graph.ts}`. For each, journal the C site it is
   (decisions.md lists them) or why it reads text. Code that copies a value to
   another object (C: `fdpgen/layout.c:354`, `dotgen/dotsplines.c:804,812`,
   `attr.c`) copies the raw string: find those with a search for `.set(` fed by
   `.get(` on another map.
4. Add v01's attributes to a test that compares with native's plain output
   (captured in survey.md's native column, `harness/native/`).

## Write-set

`src/model/{attr-map.ts (new),attr-map.test.ts (new),node.ts,edge.ts,graph.ts,lazy-attrs.ts}`,
the files of step 3, any file whose only change is a construction site or a
`get` to `getRaw` (push-forward), tests that pinned a marked value from `get`.

## Read-set

`src/model/lazy-attrs.ts`, `src/common/attr-get.ts`, `src/common/html-string.ts`,
the step-3 sites (line ranges above), `lib/common/utils.c:380-500`,
`lib/cgraph/attr.c:80-260,640-660`, `lib/cgraph/write.c:220-240,610-630`.

## Interface contracts

Output for T3, T4: `AttrMap` with `get` (text) and `getRaw` (stored). Every
html-aware reader uses `getRaw`; T4 changes the mark without touching readers.

## Acceptance (Given/When/Then)

- Given an `AttrMap` holding `label` = mark + `<b>x</b>`, when `get('label')`
  and `getRaw('label')` are read, then they are `<b>x</b>` and the stored string.
- Given v01, when rendered `plain`, `dot`, `svg`, then each equals native
  (structurally for svg), stderr included (`using box for unknown shape \001box`
  disappears as in native).
- Given h15, when rendered `svg`, then `xlink:href` is `u` and `xlink:title` `t`.
- Given every golden and every html-label test, when run, then green: no html
  label became text.

## Quality bar

`AttrMap` contract tests (get, getRaw, undefined, iteration raw, copy keeps
html). Gates 1 to 3 (goldens are the html-label net).

Observability: N/A — no new observable operations.
Rollback: reversible.
