# Decision journal — graphviz 16.1.3 re-baseline (#356)

Append-only. Each row also goes to `plans/decision-journal.md`.

| Date | Task | Decision / observation | Evidence |
|---|---|---|---|
| 2026-12-07 | planning | Upstream MR 5152 merged after the 16.1.3 tag as `e0c59b69a` (`agstrcanon` writes the caller's buffer, 17.0.0); not in `31c6e755e`. It cherry-picks cleanly onto 16.1.3 and removes `test_2876`'s `xfail`; the old `output.c` patch's test hunk no longer applies. → AD-2, AD-3. | `git merge-base --is-ancestor e0c59b69a 16.1.3` false; `git apply --check` of old 0001 fails at `tests/test_regression.py:7197` |
| 2026-12-07 | planning | Pristine 16.1.3 built at `~/git/graphviz-16.1.3/build` (user-created worktree, branch `oracle/16.1.3`) with the 16.1.2 pristine CMake keys, bison homebrew, flex `/usr/bin/flex`: `dot -V` 16.1.3 (20261206.1658), plugins 8.0.18. | planning log |
| 2026-12-07 | planning | T3 and T4 land as one commit: T3 moves `ORACLE_CORPUS_ROOT` to 16.1.3's `tests/`, after which `corpus-manifest.test.ts` fails until T4's manifest holds the 7 new inputs. | #297 journal precedent |
