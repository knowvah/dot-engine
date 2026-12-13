# Decision journal

| Time | Task | Decision | Why | Flag for review |
|---|---|---|---|---|
| 12-12 16:53 | start | Mission commits are unsigned (`git -c commit.gpgsign=false commit`); the repo config is unchanged. The maintainer signs when landing the branch | `commit.gpgsign=true` waits for a hardware key touch. CONTRIBUTING.md ("The commit-heavy workflow") and part-5 AD-1 both describe unsigned branch commits | **yes** |
| 12-12 16:54 | T1 | 24 cases saved; two runs give the same file; a missing build exits 1 and leaves `expected.json` alone | Meets T1's criteria | no |
| 12-12 16:54 | T1 | `pos` also accepts whitespace before either number (`1, 2`) but not before the comma; `1,2e` reads as 1,2 | That is what C's `sscanf` does in the saved output, so T3 follows it | no |
| 12-12 16:55 | T2 | ADR-0007 written, status Proposed; a default of `""` counts as set | Contract says each item returns what was set, and a `node [x=""]` sets it | no |
| 12-12 16:57 | T3 | Nodes are numbered at the start of each `edges()` call, not once when the reader is made | The builder can add nodes between reads; a fixed numbering would give an undefined `tail` or `head`. Fits decision 3 better and stays linear. ADR-0007 item 7 reworded to match, in its own commit | **yes** |
| 12-12 16:57 | T3 | Unrelated, to file: `init-dim.ts` rejects `pos` numbers written `.5`, `1.` or `+1`, which C accepts | From reading its pattern; not run through a neato layout. Outside this mission | **yes** |
| 12-12 16:58 | T4 | The export test checks the exact list, so a new export also fails it until it is added | Reports both a lost name and an accidental one | no |
| 12-12 16:59 | T5 | 23 of 24 cases match Graphviz 16.1.3. The other is the known `key` difference; its comparison page is [known-differences.md](known-differences.md) | Two values broken by hand in `expected.json` made exactly those two cases fail by name | no |
| 12-12 16:59 | T5 | To file: a repeated edge `key` makes an extra edge (parser) | Found during planning; affects all outputs. Not filed, as the brief says | **yes** |
| 12-12 17:00 | T7 | Committed before T6, which was waiting for a quiet machine | They are independent. The README example was run and its output compared | no |
| 12-12 17:30 | T6 | Timings are **rough**: the load stayed above 4 for the whole 30-minute wait (19.7 to 24.1 while timing). See the table below | The brief's rule for a busy machine. The limit that matters, 1 s for `world.gv`, is met even so | no |
| 12-12 17:30 | T6 | The CI test was checked against a deliberate `outEdges()` per node: 67.8 times as long for 8 times the size, so it fails | Meets T6's criterion | no |

## T6 timings

Median of 7 reads of everything, built package, Node 26.3.1.

| Graph | Nodes | Edges | Attributes | Median | Against previous size | Load |
|---|---|---|---|---|---|---|
| `4elt.gv` | 15,606 | 45,878 | 15,606 | 26.3 ms | | 24.1 |
| `world.gv` | 148,201 | 148,200 | 444,603 | 110.3 ms (first read 116.4) | | 22.7 |
| generated | 25,000 | 25,000 | 150,000 | 21.4 ms | | 22.7 |
| generated | 50,000 | 50,000 | 300,000 | 37.8 ms | 1.8 times | 22.7 |
| generated | 100,000 | 100,000 | 600,000 | 77.4 ms | 2.0 times | 21.1 |
| generated | 200,000 | 200,000 | 1,200,000 | 167.9 ms | 2.2 times | 19.7 |

## Entries after T6

| Time | Task | Decision | Why | Flag for review |
|---|---|---|---|---|
| 12-12 17:32 | T8 | The `init-dim.ts` finding is confirmed in the port: neato ignores `.5,+1!` and `1.,2.!` but honors `0.5,1!` | Graphviz's side rests on `user_pos` and T1's `sscanf` output; its neato plugin did not load here | **yes** |
| 12-12 17:34 | T8 | Unrelated, to file: `dist/errors.d.ts` imports `./parser/dot.js`, whose types are not in the package, so a project with `skipLibCheck: false` fails | Same error in the published 2.13.5, so not caused here. With `skipLibCheck: true` the new types check cleanly | **yes** |
| 12-12 17:38 | T8 | All final checks pass; results are in the README summary. CodeQL scanned `90034777`; only files in `plans/` change after it | | no |
| 12-12 17:38 | T8 | Types for both commits were built from a `git archive` copy, which lacks the generated parser's types, so both report the same two `dot.js` errors | The emitted declarations still compare: only the planned lines and `api/read-graph.d.ts` differ | no |
| 12-12 17:43 | after | The maintainer asked to push, open the PR and file the bugs. Filed #379 (`key`) and #380 (type file). **Not filed:** the `init-dim.ts` bug | `chore/issue-queue` already fixes it in `3409e3d1` (#318); checked by running that branch | no |
| 12-13 15:35 | after | The growth test measures CPU time, not wall-clock time | Beside other test files on a machine at load 75 to 140 the wall clock gave ratios from 5.7 to 39.8 and failed 2 runs of 7; CPU time gave 7.7 to 11.4 in 6 runs. A deliberate `outEdges()` per node still fails it, at 64.7 | no |
| 12-13 15:35 | after | The branch merges cleanly with `chore/issue-queue` at `a0fd863b`; on the merged tree the type check passes and so do these tests, but for the timing test above | The queue changed the parser and the writer. Its #379 will need the `key` exception removed, here and in ADR-0007 | no |
| 12-13 15:45 | after | ADR-0007 accepted by the maintainer as written; its status now says so | The release that carries `readGraph` fixes its shape | no |
