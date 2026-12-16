<!-- SPDX-License-Identifier: EPL-2.0 -->

# T2: the ledger names concSlope

**Agent:** inline. **Depends on:** T1.
**Commit:** `docs(T2): name conc_slope among the modelled atan2 calls`.

## Write-set

| File | Change |
|---|---|
| `docs/known-divergences.md` | one sentence in the fdp atan2 bullet ([AD-4](../decisions.md#ad-4-extend-the-existing-fdp-atan2-ledger-bullet)) |
| `docs-site/<locale>/divergences.md` (23: cs da de es et fi fr hu is it ja ko nl no pl pt-br ro ru sk sv tr zh-cn zh-tw) | the same sentence, translated; `sourceHash` refreshed by the script |

## Steps

1. English, after the sentence ending "(about 0.4% of random inputs;
   `windows-KW91` and `share-b106` meet one)." (line ~1861 at the base), wrapped
   at the file's width, in substance: "dot's `conc_slope` (`splines.c`, under
   `concentrate=true`; port `concSlope`) calls the same model for its four
   `atan2` calls since [#370](https://github.com/knowvah/dot-engine/issues/370);
   every other `atan2` call uses `Math.atan2`." Check the second clause against
   `grep -rn "Math.atan2" src --include=*.ts | grep -v test` before writing it.
2. Each locale: find the bullet by its `libm-atan2.ts` mention; add the
   sentence in that locale's language and its code-span conventions.
3. `npm run docs:i18n-hashes`, then `npm run docs:i18n-status` (`stale pages: 0`).
   Gate 4.
4. Commit.

## Acceptance criteria

- Given the head, when `grep -c "concSlope" docs/known-divergences.md docs-site/*/divergences.md`
  runs, then each of the 24 files counts at least 1.
- Given the head, when `npm run docs:i18n-status` runs, then it prints `stale pages: 0`.
- Given gate 4, when run, then it exits 0 (translation lint included).

## Observability requirements

N/A: documentation only.

## Rollback notes

Reversible: revert the commit.
