# T16 — reports and docs (`docs(T16)`)

## Steps (orchestrator, then documentation-engineer for the locales)
1. Reports: `npx tsx test/corpus/parity-report.ts` (PARITY.md, PARITY-<engine>.md, PARITY-dot-dot.md,
   PARITY-dot-plain.md) and any dashboard not yet re-run (`npm run survey:dashboard`, `xdot-`, `json-`,
   `map-dashboard.ts`). If `parity-report.ts` rewrites `PERF.md`, restore it (AD-11).
2. `docs/known-divergences.md`:
   - the universe sentence and count tables → 16.1.3 numbers; oracle prose → 16.1.3 carried and its dirs;
   - `## 16.1.2 ports` (`{#pending-16-1-2-ports}`): mark which issues remain open, and add **`## 16.1.3 ports`**
     (`{#pending-16-1-3-ports}`): one row per issue (#358–#362, #365 and any new `upstream-16.1.3` issue) with
     its id count and engines (AD-4);
   - the U-series section (`{#u-series}`): the carried fix is now upstream's merged `e0c59b69a` (17.0.0), carried
     onto 16.1.3 (AD-2);
   - the render-skip section: still 16.1.3 behaviour; update counts only.
   `known-divergences-examples.test.ts` must still pass.
3. `docs-site/divergences.md` and `docs-site/divergences-proc3d-a2.md`: same facts.
4. Locales: dispatch **documentation-engineer** with the English diffs of the pages changed in steps 2–3 for the
   23 locale copies (`docs-site/<prefix>/`): translate only the changed passages and set each page's `sourceHash`
   with the repo's i18n hash script. Gate: `npm run docs:i18n-status` 0 stale × 23, `test/docs` green.
5. `docs/adr/0004-graphviz-16.1.2-oracle.md`: Status "Superseded by ADR-0006 (graphviz 16.1.3)";
   `docs/adr/0003-upstream-fix-forward.md`: a line under Status: "Version clause superseded by ADR-0006".
6. Project `CLAUDE.md` Verification section: oracle = 16.1.3 carried (`~/git/sseely/graphviz-carried-1613`,
   `/tmp/ghl1613-carried{,-all}`), pristine 16.1.3 bisect build (`~/git/graphviz-16.1.3`, `/tmp/ghl1613{,-all}`),
   ADR-0006; the 16.1.2 builds kept for bisecting a 16.1.2 → 16.1.3 change; drop the oldest references the
   paragraph no longer needs only if CLAUDE.md would pass 200 lines.

## Write-set
`test/corpus/PARITY*.md`, `docs/known-divergences.md`, `docs-site/divergences*.md`,
`docs-site/<23 prefixes>/divergences*.md`, `docs/adr/0003-upstream-fix-forward.md`,
`docs/adr/0004-graphviz-16.1.2-oracle.md`, `CLAUDE.md`.

## Acceptance criteria
- Given `known-divergences.md`, then no "16.1.2" remains as the current oracle (history passages may keep it),
  and the 16.1.3-ports section lists every issue with ≥1 id from T13.
- Given the locale check, then 0 stale × 23 and `npx vitest run test/docs` green.
- Gates: typecheck, `npm test`, goldens, corpus + docs green.

## Observability / rollback
N/A. Reversible.
