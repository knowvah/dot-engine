# T1: warning sites in the registry; no trailing newlines (#246)

## Context

`test/tools/failure-sites/scan.ts` builds `test/corpus/failure-sites.json`
(500 rows, `generatedFrom.cRoot` `graphviz-16.1.2/lib`). Its `SITE_SPECS`
(`scan.ts:202-209`) has `agerrorf` and `agerr-return` (agerr(AGERR) followed
by a failing return; 16.1.2 has none) and no warning kinds, so #318's
"same gap at sites nobody has probed" is invisible to it. The issue's method
step 1 is this task. Decisions: [AD-2](../decisions.md#ad-2-scanner-extension),
[AD-6](../decisions.md#ad-6-trailing-newline-literals).

`src/common/agerr.ts:8-15` (its AD-7): every call site strips C's trailing
`\n`; `agerr*` finishes the line. `src/ortho/index.ts:147-149` keeps it, so the
port prints an extra empty line (#246; probe `dot-c246-ortho-label`). Planning
also found `src/layout/neato/poly.ts:262` and `:300`.

## Task

1. `scan.ts`: add `CKind`s `'agwarningf'` (`/(?<![\w.>])agwarningf\s*\(/g`)
   and `'agerr-prev'` (`/(?<![\w.>])agerr\s*\(\s*AGPREV\b/g`); fold any
   `agerr(AGWARN` into `'agwarningf'`. Make `callMessage` join adjacent string
   literals (`"a" "b"` → `ab`; `compound.c:310-311`). Do not change ids of
   existing kinds.
2. `scan.test.ts`: cases for both kinds, adjacent-literal joining, and a
   `agerr(AGPREV, …)` inside a loop body.
3. Regenerate: `npx tsx test/tools/failure-sites/cli.ts --c ~/git/graphviz-16.1.2/lib --src src --out test/corpus/failure-sites.json`.
   Journal the printed counts. Expected about 135 `agwarningf` and 25
   `agerr-prev` new rows; existing hand fields survive (`mergeRows`).
4. New `test/corpus/agerr-literals.test.ts`: walk `src/**/*.ts` (not tests),
   find each `agerrorf(`, `agwarningf(`, `agerr(` call (multi-line; first
   string or template-literal argument; for `agerr` the second), and fail
   listing `file:line` when the literal ends in `\n`. `agerrPartial` is
   exempt. Include a pure-function unit case for the matcher.
5. Fix every hit: drop the trailing `\n` (ortho #246, `poly.ts` ×2, any other).
   Add a stderr test for #246: `digraph { splines=ortho; a -> b [label=x]; }`
   under dot prints exactly native's one line
   ([../harness/native/dot-c246-ortho-label.err](../harness/native/dot-c246-ortho-label.err)).

## Write-set

`test/tools/failure-sites/scan.ts`, `test/tools/failure-sites/scan.test.ts`,
`test/corpus/failure-sites.json`, `test/corpus/agerr-literals.test.ts` (new),
`src/ortho/index.ts`, `src/layout/neato/poly.ts`, the ortho/poly test files,
and any `src/` file step 4 flags (journal each).

## Read-set

`scan.ts:200-260` (C sites), `scan.ts:575-640` (merge), `cli.ts`,
`test/corpus/failure-sites.test.ts`, `src/common/agerr.ts:1-30,170-215`,
`~/git/graphviz-16.1.2/lib/ortho/ortho.c:1195-1202`.

## Interface outputs (consumed by T7)

Registry rows `{ id: "<lib/...c>#<fn>#agwarningf#<n>" | "...#agerr-prev#<n>",
c: { kind: 'agwarningf' | 'agerr-prev', message: string | null, … },
port: {…} | null, class, note }`.

## Acceptance criteria

- Given `agwarningf("x %s\n", a)` in a C function, when `scanC` runs, then one
  site of kind `agwarningf` with message `x %s\n` is returned.
- Given `"a" "b"` as the format, when `scanC` runs, then message is `ab`.
- Given the regenerated registry, when `failure-sites.test.ts` runs, then it
  passes and every pre-existing id keeps its hand fields.
- Given `src/`, when `agerr-literals.test.ts` runs, then no literal ends in `\n`.
- Given probe `dot-c246-ortho-label`, when rendered by the port, then stderr
  equals native's single line.

## Quality bar

Typecheck clean; scanner functions stay pure (cli.ts does IO); complexity hook
limits.

## Observability / rollback

N/A — test tooling and stderr text. Reversible.
