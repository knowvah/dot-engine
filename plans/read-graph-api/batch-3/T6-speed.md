# T6: check speed

**Task:** show that reading time grows in step with graph size, in CI and on the two
real graphs.

**Writes:** `test/read-graph/growth.test.ts`, `test/read-graph/time-real-graphs.mjs`

**Reads:** [decision 6](../decisions.md#6-checking-growth)

**How**

- **In CI:** generate a graph with about as many edges as nodes and a few attributes
  each. Time only the reading, never the parsing. Warm up first, then take the best of
  five at 5,000 nodes and at 40,000.
- A read visits every node, edge, attribute and position, and adds up something from
  each, so the work cannot be skipped.
- **By hand:** `time-real-graphs.mjs` takes file paths as arguments and prints only
  counts and times. Run it on the built package with both real graphs, and on generated
  graphs of 25,000, 50,000, 100,000 and 200,000 nodes.

**Done when**

- Given a graph 8 times larger, the best read takes less than 20 times as long.
- Given a deliberate `outEdges()` call per node, tried by hand, the test fails. Undo it.
- The journal has the doubling times, the real graphs' times and the load for each.
- Given `world.gv` with the load below 4, a read takes less than 1 s. **Otherwise stop.**
- No name, address or attribute value from `world.gv` appears anywhere.

**Quality bar:** batch gates pass; the CI test adds less than 10 s to `npm test`.
**Observability:** N/A, no new observable operations.
**Rollback:** reversible.
**Commit:** `test(T6): check that reading a graph stays linear`
