# T1: port `conc_slope`'s two fallbacks, with tests

## Context

C 16.1.2 (`lib/common/splines.c:295-320`, commits `154365525` and
`fe5ff99a6`):

```c
static double conc_slope(node_t *n) {
  double s_in, s_out, m_in, m_out;
  int cnt_in, cnt_out;
  edge_t *e;

  s_in = s_out = 0.0;
  for (cnt_in = 0; (e = ND_in(n).list[cnt_in]); cnt_in++)
    s_in += ND_coord(agtail(e)).x;
  for (cnt_out = 0; (e = ND_out(n).list[cnt_out]); cnt_out++)
    s_out += ND_coord(aghead(e)).x;
  if (cnt_in > 0) {
    const double x1 = ND_coord(n).x - s_in / cnt_in;
    const double y1 = ND_coord(n).y - ND_coord(agtail(ND_in(n).list[0])).y;
    m_in = atan2(y1, x1);
  } else {
    m_in = atan2(ND_coord(n).y, ND_coord(n).x);
  }
  if (cnt_out > 0) {
    const double x2 = s_out / cnt_out - ND_coord(n).x;
    const double y2 = ND_coord(aghead(ND_out(n).list[0])).y - ND_coord(n).y;
    m_out = atan2(y2, x2);
  } else {
    m_out = atan2(-ND_coord(n).y, -ND_coord(n).x);
  }
  return (m_in + m_out) / 2.0;
}
```

The port (`src/common/splines-path-shared.ts:45-58`) has 16.1.1's body: no
guard, so a zero count gives NaN from `0 / 0` and `list[0]` throws.

## Task (TDD)

1. **Red.** Add a `describe('concSlope (16.1.2 fallbacks)')` to
   `src/common/splines-path-shared.test.ts`. Build nodes as the file's `node(x, y)`
   helper does (`makeNodeInfo()` plus `coord`), adding `in`/`out` lists whose
   edges carry `tail`/`head` nodes with coordinates. One test each for:
   - both counts > 0: the old formula (pins that nothing else moved);
   - `out` empty (`size 0`, `list []`): `(atan2(y1, x1) + atan2(-y, -x)) / 2`;
   - `in` empty: `(atan2(y, x) + atan2(y2, x2)) / 2`;
   - both empty: `(atan2(y, x) + atan2(-y, -x)) / 2`;
   - `info.in` and `info.out` `undefined`: same as both empty, no throw (AD-1).
   Use node coordinates that make each fallback differ from the old formula's
   NaN, and assert exact values with `toBe`. Write the expected expression
   out in the test with a comment naming the C line (`splines.c:310`, `:317`).
   Confirm the three zero-count tests fail on the unfixed code. (Planning's
   count. Execution wrote four zero-count tests and `2764`'s head, and all
   five failed on the unfixed body: journal, T1.)
2. **Green.** Port the body per AD-1: the same locals, the same operand order,
   `let mIn`/`let mOut` assigned in the two `if`/`else`. Keep
   `cntIn = inE?.size ?? 0` and `cntOut = outE?.size ?? 0`. The function stays
   under 30 NLOC and CCN 10 (the complexity hook blocks otherwise).
3. **Docblock (AD-4).** Replace "only called for spline-merge (concentrator)
   nodes, which always carry both lists" with the fallback rule and
   `@see lib/common/splines.c:conc_slope (16.1.2, 154365525, fe5ff99a6)`. Say
   that `endpath` can call it on the real head of a hackflag edge, which may
   have no out edges (upstream #2764). Update the file header's `@see` if it
   cites line numbers.
4. Gates 1-2, then commit `fix(T1): …`.

## Write-set

`src/common/splines-path-shared.ts`, `src/common/splines-path-shared.test.ts`.

## Read-set

`~/git/graphviz-16.1.2/lib/common/splines.c:290-325`;
`git -C ~/git/graphviz-16.1.2 show 154365525 fe5ff99a6 -- lib/common/splines.c`;
`src/common/splines-path-shared.ts:1-60, 220-258`;
`src/common/splines-path-shared.test.ts:1-31` (fixture helper);
`src/model/nodeInfo.ts` (`in`, `out` list shape).

## Acceptance criteria

- Given a node with in edges and no out edges, when `concSlope` runs, then it
  returns `(atan2(y1, x1) + atan2(-y, -x)) / 2` with C's operands.
- Given a node with out edges and no in edges, when it runs, then it returns
  `(atan2(y, x) + atan2(y2, x2)) / 2`.
- Given a node with neither (empty or absent lists), when it runs, then it
  returns `(atan2(y, x) + atan2(-y, -x)) / 2` and does not throw.
- Given a node with both, when it runs, then the result equals the base
  formula bit for bit.
- Given the full suite, when `npm test` runs, then it passes.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (revert the commit).
