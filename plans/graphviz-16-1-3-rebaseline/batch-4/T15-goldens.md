# T15 — golden references (`test(T15)`, typescript-pro)

## Context
`test/golden/gen-svg-refs.ts` (svg refs plus non-manifest xdot refs) and `gen-xdot-refs.ts` regenerate the
native refs from `oracle-paths.mjs` (16.1.3 carried after T3). They refresh only refs that exist and accept
complete output regardless of exit status. `refs-port/*.svg` are port pins: leave them. Refs `PROVENANCE.md`
lists as kept at 16.1.1 (render skip, #297) stay unless 16.1.3 now renders them. AD-7.

## Task
1. Reproducibility first: point both generators at the 16.1.2 carried build
   (`DOT_BIN=~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`, `GVBINDIR=/tmp/ghl1612-carried` / `-all`) into
   a scratch copy and confirm they reproduce the committed refs byte-for-byte. Any mismatch: stop and report it.
2. Regenerate both sets on 16.1.3. Run `bash test/golden/gates.sh` and the xdot suite.
3. Each failing golden: cite its T13 group; if 16.1.3-caused, add it to `known-failing.json` with the issue
   number (format per `test/helpers/known-failing.ts`). Otherwise stop 1/6.
4. `test/golden/inputs/PROVENANCE.md`: refs are graphviz 16.1.3 carried captures via the two generators; keep the
   kept-at-16.1.1 list current.

## Write-set
`test/golden/refs/*.svg`, `test/golden/refs-xdot/*.xdot`, `test/golden/known-failing.json`,
`test/golden/inputs/PROVENANCE.md`.

## Acceptance criteria
- Given the generators on 16.1.2 carried, then they reproduce the committed refs byte-for-byte.
- Given the regenerated refs, then `gates.sh` passes 5/5 with every 16.1.3-caused failure in
  `known-failing.json` naming its issue, and no other failure.
- Given `refs-port/`, then it is unchanged.
- Gates: typecheck, `npm test`, goldens, corpus + docs green.

## Observability / rollback
N/A. Reversible (refs restorable from `$BASE/old/`).
