<!-- SPDX-License-Identifier: EPL-2.0 -->

# T3: comment the model, colour, arrow, xdot and debug types

## Task

Add a TSDoc comment to every member in
[undocumented.txt](../harness/undocumented.txt) outside `src/gvc` and
`src/parser/dot.d.ts`. Change no token outside comments.

- Say what the code does; read who writes the field. Give units: layout fields
  differ (inches in `NodeInfo.width`, points elsewhere), and `FdpDndata` and the
  neato data are engine-internal.
- Union types (`ArrowDrawOp`, `GVColor`, `DebugRecord`): typedoc wants the
  comment on each property inside each variant. Put a shared property's comment
  on each variant that has it.
- `FontnameKind`: give the numbers 0, 1 and 2, since only its type is exported.
- `src/model/attr-map.ts`: the comment says `@internal` and that no entry exports
  the type. `excludeInternal` would hide it, so remove the tag and correct the
  text: `readGraph` is still the way to read values. The "itself" entries
  (`GVColor`, `XdotAlign`, `XdotColorStop`, `XdotPoint`) need a comment on the
  type.
- Cite C with `@see`: `lib/circogen/circular.h`, `lib/common/types.h`,
  `lib/common/color.h`, `lib/xdot/xdot.h`, `lib/fdpgen/fdp.h`.

## Write-set

`src/common/arrows-types.ts`, `src/common/color.ts`, `src/debug.ts`,
`src/model/{algData,attr-map,geom,layoutParams,nodeInfo,rankEntry}.ts`,
`src/xdot/types.ts`.

## Acceptance criteria

- Given `git diff` for this task, when read, then only comment lines change.
- Given the T2 and T3 bundles, when `cmp` compares them, then they are equal, or
  differ only in the comment that `AttrMap`'s class body carries.
- Given T5's exports, when typedoc runs, then no member of these files is named.

**Quality bar:** gates 1 and 2. Each file stays within 500 lines.
**Observability:** N/A — no new observable operations.
**Rollback:** Reversible.
**Commit:** `docs(T3): comment the types the public types refer to`
