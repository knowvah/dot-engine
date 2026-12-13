# T4: export readGraph

**Task:** publish the function and its types from `/api`. The root package already
re-exports everything from there.

**Writes:** `src/api/index.ts`, `src/entry.test.ts`

**Reads:** [contract.md](../contract.md); `src/index.ts:170-197`

**Types to export:** `GraphReader`, `NodeView`, `EdgeView`, `AttributeView`

**Done when**

- Given an import from the root or from `/api`, `readGraph` is a function, and it is the
  same one.
- Given the functions and values exported before this task from the root, `/api` and
  `/render`, all are still exported. Write the three lists out in the test, so a missing
  name is reported by name. Take them from the code at `86ca25a6`.
- No new name collides with one the root already exports.
- The header comment of `src/api/index.ts` mentions reading a parsed graph.

**Quality bar:** batch gates pass.
**Observability:** N/A, no new observable operations.
**Rollback:** reversible before release.
**Commit:** `feat(T4): export readGraph from the api and root entries`
