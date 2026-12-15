<!-- SPDX-License-Identifier: EPL-2.0 -->

# T1: `basic_merge` and `merge_oneway`

**Agent:** inline. **Depends on:** none.
**Commit:** `fix(dot): saturate merged edge weights as basic_merge does`

## Context

`class1`, `reverse_edge`, `flat_rev`, `class2`, `interclexp`, `map_path` and `mergevirtual`
all merge through `mergeOneway`. Two edges of weight 2000000000 give 4000000000 in the port
and 2147483647 in C. `x_cutval` (`src/layout/dot/ns-range.ts:sumXVals`) rejects the first.

## Write-set

| File | Change |
|---|---|
| `src/layout/dot/fastgr.ts` | `basicMerge`, `mergeOneway`; delete `mergeWeightsInto`; two imports |
| `src/layout/dot/fastgr.branch.test.ts` | line 21 and lines 313-394 |
| `src/layout/dot/merge-weight-2750.test.ts` | new: two drawings against native |
| `src/layout/dot/__fixtures__/2750-{concentrate,flat}.native-16.1.3.svg` | new, captured |
| `test/corpus/failure-sites.json` | the row `lib/dotgen/fastgr.c#merge_oneway#agwarningf#1` |

## Read-set

`src/layout/dot/fastgr.ts:190-221`, `src/util/overflow.ts:9-32`,
`src/layout/dot/ortho-failure-2784.test.ts` (how a test reads a fixture),
`test/corpus/failure-sites.json:3225-3247`; C `lib/dotgen/fastgr.c:212-231`.
Decisions: AD-1, AD-2 in `../decisions.md`.

## Task

1. Red: write the tests below. Capture the fixtures with the oracle (`-Tsvg`) from

   ```
   digraph{concentrate=true a->b[weight=2000000000] a->b[weight=2000000000]}
   digraph{{rank=same a b} a->b[weight=2000000000] a->b[weight=2000000000] a->c b->d}
   ```
2. Port, in C's order:

   ```ts
   /** @see lib/dotgen/fastgr.c:basic_merge */
   export function basicMerge(e: Edge, rep: Edge): void {
     const em = e.info.minlen ?? 1;
     if ((rep.info.minlen ?? 1) < em) rep.info.minlen = em;
     for (let f: Edge | undefined = rep; f !== undefined; f = f.info.to_virt) {
       f.info.count = (f.info.count ?? 1) + (e.info.count ?? 1);
       f.info.xpenalty = (f.info.xpenalty ?? 0) + (e.info.xpenalty ?? 0);
       f.info.weight = saddSaturate(f.info.weight ?? 0, e.info.weight ?? 1);
     }
   }
   ```

   `mergeOneway`: the C's test, `agwarningf('merge_oneway glitch')` and return; then set
   `to_virt` and call `basicMerge`. Say in a comment that C's assert is compiled out in the
   oracle. No trailing `\n` in the message: `agerr-literals.test.ts` rejects it.
3. Correct the `@see` tags: `fastgr.c:merge_oneway`, not `mergeOneway`.
4. In `failure-sites.json`, edit only that row: `port` is `src/layout/dot/fastgr.ts`,
   `mergeOneway`, behaviour `agerr`; `class` is `mirror`; `note` is
   `test: src/layout/dot/fastgr.branch.test.ts`. The row above it is a model. Do not
   regenerate the file.

## Acceptance criteria

- Given `rep` and `e` of weight 2000000000 each, when `basicMerge` runs, then `rep`'s weight
  is 2147483647; given 1073741824 and 1073741823 it is 2147483647, and given 2 and 5 it is 7.
- Given `e` with `minlen` 4 and a chain `rep1 -> rep2`, both with `minlen` 1, then `rep1` has
  4 and `rep2` keeps 1, while both get the weight, the count and the `xpenalty`.
- Given `e` with `count` 3 and `rep` with `count` 2, then `rep` has 5.
- Given `e.to_virt === rep`, or `rep.to_virt === e`, when `mergeOneway` runs, then it warns
  `Warning: merge_oneway glitch` once and changes neither edge.
- Given the two graphs of step 1, when they are rendered, then each svg equals its fixture.

## Quality bar

Red tests first. Six existing tests were red on the prototype:

- two of `mergeWeightsInto`: move their cases to `basicMerge`;
- "does nothing (early return) when e.to_virt is already set": the new expectation is the
  overwrite (AD-2, row 4);
- three of `basicMerge`, only because the prototype did not export it. They must pass here
  unchanged.

Then `npm run typecheck` and
`npx vitest run src/layout/dot src/util test/corpus/failure-sites.test.ts test/corpus/agerr-literals.test.ts`
green.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the commit.
