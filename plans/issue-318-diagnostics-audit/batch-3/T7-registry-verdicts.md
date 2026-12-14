# T7: a verdict for every diagnostic site

## Context

[AD-3](../decisions.md#ad-3-where-a-verdict-lives): the registry is where a
site's verdict lives; #318's done criterion is "no reachable site is
`not-ported` without a journaled reason". After T1 the registry has rows of
kind `agerrorf`, `agwarningf`, `agerr-prev`; after T2–T6 the in-scope sites
are ported and their port symbols carry `@see` tags.

## Task

1. Regenerate (`cli.ts`, as T1 step 3). Journal the counts by kind and class.
2. For every row of those three kinds:
   - ported (port prints C's text at C's site; a test pins it): `class:
     'mirror'`, `note: 'test: <test file>'` (keep an existing hand class
     other than the automatic ones, e.g. `port-bug`, `upstream-fix`);
   - not reachable from the port's entry points: `note: 'not needed: <reason>'`
     (CLI flag, plugin loading, `-n` mode, alloc failure, compiled out,
     cgraph invariant the port's types exclude, renderer the port lacks, …);
   - reachable, not ported, outside this mission:
     `note: 'deferred: #318 group <engines|htmllex|images|plugins>'`
     ([../README.md#remaining-groups](../README.md#remaining-groups)).
   Sites inside `routespl.c` and `emit.c`: `note: 'deferred: #323'` /
   `'deferred: #319'` unless already ported. Rows already `mirror` keep their
   class; add a note only if empty.
3. `test/corpus/failure-sites.test.ts`: a case that every row of the three
   kinds is `mirror` or has a non-empty note matching
   `/^(test: |not needed: |deferred: #\d+)/`.
4. `harness/verdicts.md`: one table, one line per C file: sites, mirror,
   not needed, deferred (by group), plus the per-function verdicts journaled
   in T2–T6. Used for the #318 comment.

Planning's estimate of the split is in
[../harness/results/c-sites-planning.tsv](../harness/results/c-sites-planning.tsv)
(text search, not authoritative); corpus reach of the deferred sites is in
[../harness/survey.md](../harness/survey.md#reach-of-deferred-sites).

## Write-set

`test/corpus/failure-sites.json`, `test/corpus/failure-sites.test.ts`,
`plans/issue-318-diagnostics-audit/harness/verdicts.md` (new).

## Acceptance criteria

- Given the regenerated registry, when `failure-sites.test.ts` runs, then the
  new verdict case and every existing case pass.
- Given any in-scope probe of survey.md, then its C site's row is `mirror`.
- Given a `deferred` row, then its group is one of the README's groups.

## Observability / rollback

N/A — registry data and a test. Reversible.
