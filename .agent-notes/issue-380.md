# issue-380 mission — observations (2026-12-15)

## Observation: tsc never copies a hand-written or generated .d.ts to outDir
- **Context**: `dist/errors.d.ts` imported `./parser/dot.js`, typed only by
  the peggy-generated `src/parser/dot.d.ts`.
- **Finding**: `tsc -p tsconfig.build.json` (emitDeclarationOnly) emits a
  `.d.ts` per `.ts` input; a `.d.ts` input is type-checked but not copied, so
  the emitted import pointed at nothing. `build:types` now copies that file.
- **Impact**: any new `src/` import of a module typed only by a `.d.ts`
  (generated or hand-written) needs its own copy step in `build:types`;
  `npm run check:packed-types` fails with TS2307 naming the file if missed.
  `skipLibCheck: true` in a consumer hides the error and turns the type to
  `any`.
- **Confidence**: High
