## Observation: comparing with native does not prove a documentation sentence
- **Context**: T5 of the graphviz docs mission, writing the pilot pages.
- **Finding**: All samples matched native Graphviz, yet three sentences were
  wrong (last line under `BALIGN`, spare space in a table with `WIDTH`,
  `ALIGN=RIGHT` on a nested table). Native does the same odd thing, so the
  comparison passes. Looking at the drawing, or drawing it with and without the
  feature, found them.
- **Impact**: For each claim, draw both cases. Test shapes that are not square:
  a 50x50 table hid issue #500.
- **Confidence**: High

## Observation: tests must not import theme files that name `vitepress` types
- **Context**: `tsc --noEmit` covers `test/`, and with `skipLibCheck: false`.
- **Finding**: One `import type … from 'vitepress'` reached from a test adds
  errors from `@vueuse/core` and VitePress's own declarations.
- **Impact**: Use a small structural type, as in `theme/pending.ts` and
  `sample-fence.ts`.
- **Confidence**: High
