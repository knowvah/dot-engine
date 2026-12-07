# T14 — hand-maintained registries (`test(T14)`, typescript-pro)

## Context
The accepted-divergence registries and `engine-exclusions.json` are hand-maintained; `registry-staleness.test.ts`
checks every entry against the committed walk rows, so after batch 2 some entries are stale (the divergence
vanished on 16.1.3, or a port commit on main fixed it) and attribution classes may have moved (T12). AD-4:
**do not** add 16.1.3-caused failures here — they are pending ports, listed on their issues.

## Task
1. Run `npx vitest run test/corpus/registry-staleness.test.ts test/corpus/accepted-divergences*.test.ts
   test/corpus/engine-exclusions.test.ts test/corpus/accepted-class.test.ts`; list every failure.
2. For each stale entry: confirm with the T13 classification why the divergence is gone (cite the group); remove
   it. Never remove an entry whose divergence still reproduces.
3. Entries whose matched id changed attribution class (T12): update per the group.
4. `engine-exclusions.json`: re-check each entry's criteria against T7's timings; remove entries 16.1.3 no longer
   justifies, with the evidence in the hand-back.

## Write-set
`test/corpus/accepted-divergences.json`, `accepted-divergences-{dot,engines,json,map,plain,xdot}.json`,
`test/corpus/engine-exclusions.json`.

## Read-set
`plans/graphviz-16-1-3-rebaseline/classification/{dot,engines}.md`, `test/corpus/registry-staleness.ts`,
`test/corpus/accepted-class.ts`, `$BASE/diff/*.tsv`, [decisions.md](../decisions.md) AD-4.

## Acceptance criteria
- Given the staleness and registry tests, then they pass.
- Given each removed or changed entry, then the hand-back cites its T13 group and native evidence.
- Given the diff of each registry, then no entry was added for a 16.1.3-caused failure.
- Gates: typecheck, `npm test`, corpus + docs green.

## Observability / rollback
N/A. Reversible.
