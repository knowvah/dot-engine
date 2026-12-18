<!-- SPDX-License-Identifier: EPL-2.0 -->

# Technology Health

Versions come from `package.json` and the installed toolchain (`npx tsc -v`,
`node -v`, `node_modules/*/package.json`). Node.js EOL dates come from the
endoflife.date API (`/api/nodejs.json`). CVE status comes from
`npm audit --omit=dev` run on the repo. Date of check: 2026-12-18
(the graphviz rows and notes are from 2026-10-16).

| Repo | Component | Version | EOL Date | CVEs (High+) | Action |
|------|-----------|---------|----------|--------------|--------|
| dot-engine | Node.js (Volta pin) | 26.15.1 (running `node -v`: v26.15.1; `engines` >= 22) | 2029-04-30 | None found | OK |
| dot-engine | TypeScript (`@typescript/native`, alias of `typescript`) | ^7.1.2 (7.1.2) | n/a (tooling) | None found | OK; provides `tsc` |
| dot-engine | TypeScript 6 compiler API (`typescript`, alias of `@typescript/typescript6`) | ^6.0.2 (6.0.2, API 6.0.3) | n/a (tooling) | None found | Drop when typedoc supports TypeScript 7 |
| dot-engine | esbuild | ^0.28.1 (0.28.2) | n/a | None found | OK |
| dot-engine | vitest | ^5.1.2 (5.1.2) | n/a | None found | OK |
| dot-engine | peggy | ^5.0.0 (5.1.1) | n/a | None found | OK |
| dot-engine | vitepress / typedoc | ^1.6.0 (1.6.4) / ^0.28.20 (0.28.20) | n/a | Moderate, see Notes | OK (docs only) |
| dot-engine | semantic-release / `@semantic-release/npm` | ^26.0.2 (26.0.2) / ^14.0.1 (14.0.1) | n/a | High, see Notes | Needs Node >= 26.13; release workflow only |
| graphviz (C) | Graphviz | 16.1.0 | n/a (upstream spec) | n/a | OK (oracle, not shipped) |

## Notes

- **Runtime dependencies: none.** `npm audit --omit=dev` reports 0
  vulnerabilities (info, low, moderate, high, critical all 0). The only
  production-side entry is the optional peer `canvas` (`>=2 <4`), which `src/`
  never imports.
- **Dev-dependency advisories**: `npm audit` reports 17 moderate and 2 high, none
  in the published package. The high ones are `tar`, bundled inside the `npm`
  that `@semantic-release/npm` installs, so an override cannot reach it.
  typedoc's `minimatch` cannot be overridden either: version 11 crashes typedoc.
- **Node.js 26.15.1** is in the 26 release line (released 2026-05-05). The
  endoflife.date API lists Active LTS from 2026-10-28 and EOL 2029-04-30.
  The library itself requires only Node >= 22 (EOL 2027-04-30); Volta pins
  26.15.1 for development. Node 24's EOL is 2028-04-30.
- **TypeScript 7.1.2** type-checks and emits the declarations. Its package has
  no TypeScript 6 compiler API, which typedoc and `test/docs` import, so the
  `typescript` name is an alias of `@typescript/typescript6`. endoflife.date
  has no TypeScript page, so no EOL date is stated.
- **esbuild / vitest / peggy** are at their declared ranges. The Peggy grammar
  is compiled by `npm run parser:regen` before build, test and typecheck.
- **graphviz (C)** is the conformance oracle (ADR-0001), not a shipped
  dependency, so its version does not affect the published library's runtime
  or security posture. The 15.x build is kept for bisection only.
- **`overrides` pin**: `package.json` overrides `@knowvah/dot-engine` to the
  published 2.14.3 tarball for dev tooling that depends on it; this is not a
  dependency of the library.

## Action summary

- `OK`: Node 26.15.1, TypeScript 7.1.2, esbuild, vitest, peggy, vitepress,
  typedoc.
- `Remove later`: the TypeScript 6 alias, once typedoc supports TypeScript 7.
- No `EOL — upgrade required` items. The open dev-only advisories have no fix
  available to this repo.
