# T1: attribute entries, canonical names, byte order

## Context

The writer builds strings like `lp="1,1"` and sorts them by the text before
the first `=` (`src/render/dot/agwrite.ts` `writeDict`, `objAttrBlock`). C
prints `sym->name` through `write_canonstr` and walks a dictionary ordered by
`strcmp` on the raw name.

## Task

1. New `src/render/dot/dict-entry.ts`: `DictEntry`, the sort, and the text of
   one entry. Both name and value go through `agstrcanon`. The sort compares
   UTF-8 bytes of the name without the html marker.
2. Change every producer in `attrs.ts` and `agwrite.ts` to return entries:
   `graphInputParts`, `eagerEmptyParts`, `dictParts`, `nodeDictParts`,
   `objInputParts`, `computedPart`, `echoAttr`, `echoGraphAttr`,
   `graphLabelAttrs`, `drawAttr`, `clusterAttrs`, `graphAttrs`, and the edge
   and node part methods. No rule about *which* entries print changes here.
3. `writeDict` and `objAttrBlock` sort and join entries in one helper.

Keep raw values in entries. `drawAttr` uses `agstrcanonText` and the computed
ones quote by hand (`bb`, `lp`, `lwidth`): check each gives the same text
through `agstrcanon` before removing the special form.

## Write-set

`src/render/dot/dict-entry.ts` (new), `src/render/dot/attrs.ts`,
`src/render/dot/agwrite.ts`, their tests, `src/render/dot/attr-names.test.ts`
(new).

## Read-set

[../decisions.md](../decisions.md) AD-4; `lib/cgraph/write.c:219-315`
(`agstrcanon` to `write_dict`); `src/render/agstrcanon.ts`;
`src/common/byte-string.ts` (`encodeBytes`).

## Interface output (T3, T4)

```ts
interface DictEntry { readonly name: string; readonly value: string } // raw, html marker kept
```

## Acceptance (Given/When/Then)

- Given c205-names and c205-sub, when rendered to dot and xdot, then both
  equal native (names on graph, node, edge and in the default statements).
- Given x18 and y10, when rendered, then the order is native's, including
  `a=` and a name outside the BMP.
- Given x19 (`linelength=60`), when rendered, then the long **name** wraps.
- Given y05 (html names), when rendered, then `<b c>=1` prints in brackets and
  sorts by its text.
- Given the smoke ids, when base and head are compared on dot and xdot, then
  no output changes.

Quality bar: TDD; typecheck and the render tests green; no function over the
complexity limits. `agwrite.ts` is 533 lines and must not grow; `attrs.ts` is
494 (limit 500). Observability: N/A, no new observable operations. Rollback:
reversible. Commit: `fix(T1): print attribute names as write_canonstr does`.
