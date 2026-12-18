## Observation: TypeScript 7 is installed next to the TypeScript 6 API
- **Context**: Moving the repo from TypeScript 6 to 7.1.2 (2026-12-18).
- **Finding**: `typescript@7` exports only its version from `.`; the compiler
  API (`createProgram`, `SyntaxKind`, ...) is gone from it. typedoc 0.28.20
  peers on TypeScript 5.0-6.0, and `test/docs/api-signatures.test.ts` and
  `test/helpers/api-docs.ts` import that API. `package.json` therefore uses
  Microsoft's two-alias setup: `@typescript/native` is TypeScript 7 (the `tsc`
  binary), `typescript` is `@typescript/typescript6` (the API, plus `tsc6`).
- **Impact**: `npx tsc` is 7, `import 'typescript'` is 6. Changing
  `typescript` to a plain 7 range breaks typedoc and `test/docs`.
- **Confidence**: High

## Observation: npm keeps the old package when only an alias is introduced
- **Context**: Same change, npm 11.21.3.
- **Finding**: After `typescript` changed from `^6.0.0` to
  `npm:@typescript/typescript6@^6.0.2`, `npm install` kept the installed
  `typescript@6.0.3`, because 6.0.3 satisfies `^6.0.2`. Both packages then
  claimed the `tsc` binary. Deleting the `node_modules/typescript` entry from
  `package-lock.json` and from disk, then installing, fixed it.
- **Impact**: After adding an alias, check the `name` in
  `node_modules/<alias>/package.json`, not only the version.
- **Confidence**: High
