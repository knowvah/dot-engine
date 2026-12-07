# Batch 3 — trace every changed result to its cause

Two read-only `debugger` agents (opus) in parallel, each in its own scratch dir under `$BASE`; the orchestrator
files any new issues and commits their output files as one `docs(mission)` commit. T13a may start once T8 and T9
land, before T10–T12 finish (it is read-only and renders lightly). Parallel is justified: two disjoint diff sets,
no shared writes, each hours of native re-rendering.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T13a | [Classify dot](T13a-classify-dot.md) | debugger | `plans/graphviz-16-1-3-rebaseline/classification/dot.md` | T8, T9 | [ ] |
| T13b | [Classify engines](T13b-classify-engines.md) | debugger | `plans/graphviz-16-1-3-rebaseline/classification/engines.md` | T10, T11, T12 | [ ] |

## Method (both, AD-4, AD-5)
1. Input: `$BASE/diff/*.tsv` (every id whose result changed, either direction).
2. For each changed id and format: render with native 16.1.2 carried and 16.1.3 carried (same input, engine,
   format; dirs from T6) and diff.
3. Identical native outputs (≥8 runs on fdp, sfdp, neato, twopi): look for a `src/` commit on main after the old
   registry's last write (`git log --format=%h -1 -- <registry>` then `git log <that>..e08b9daf -- src`) that
   explains the change → group **"port commit on main"** (a regression there gets a GitHub issue). Neither → stop 6.
4. Differences that might come from the carried patch (plain or dot label text, `agstrcanon` callers): also render
   with pristine 16.1.3 to separate the patch from 16.1.3 itself.
5. Otherwise group by diff signature, then by the 16.1.3 C change that produces it: read
   `git -C ~/git/graphviz-16.1.3 log -p -w 16.1.2..16.1.3 -- <file>` and the triage in #363 and #357–#362, #365
   (`gh issue view <N>`).
6. Each group gets one line: issue (or `NEW: <title>`), C commit and `file:function`, the mechanism in one
   sentence, the id list, and one example diff hunk (≤10 lines). Improvements (ids that now match) are groups too.
7. A worsening group of more than 50 ids with no filed issue and no traceable commit → stop 7.

Output files front-load a table: `| group | issue | C change | ids | direction |`, details below. ≤500 lines each.
