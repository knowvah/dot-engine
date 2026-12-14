<!-- SPDX-License-Identifier: EPL-2.0 -->

# T2: page size and page box

**Agent:** inline. **Depends on:** none.
**Commit:** `fix(svg): saturate the page size as init_job_pagination does`

## Context

`emitSvgTag` prints width, height and viewBox with `croundNarrow32`, the low 32 bits that
16.1.2's vectorised casts kept. 16.1.3 clamps: `d2u` for the size, `d2i` for the box.

## Write-set

| File | Change |
|---|---|
| `src/util/math.ts`, `src/util/index.ts`, `src/util/util.test.ts` | `d2u` (AD-1) |
| `src/common/arith.ts`, `src/common/arith.test.ts` | delete `croundNarrow32` and its tests; reword `croundInt`'s doc (AD-2) |
| `src/render/svg-graph.ts` | `emitSvgTag`, lines 88-109, and the import |
| `src/render/svg-graph.test.ts` | out-of-range cases |
| `src/layout/dot/__fixtures__/2784.native-16.1.svg` | replace with `2784.native-16.1.3.svg` (AD-5) |
| `src/layout/dot/ortho-failure-2784.test.ts` | fixture name, header comment, the page size test |
| `src/render/svg-comments.test.ts` | fixture name |

## Read-set

`src/render/svg-graph.ts:60-120`, `src/render/svg-graph.test.ts:218-275`,
`src/common/arith.ts:55-101`; C `lib/common/emit.c:1166-1280`, `lib/util/gv_math.h:181-199`,
`plugin/core/gvrender_core_svg.c:252-266`. Decisions: AD-1, AD-2, AD-5.

## Task

1. Red: tests for `d2u` and the header.
2. Recapture the fixture (`git mv`, then overwrite):

   ```
   GVBINDIR=/tmp/ghl1613-carried ~/git/sseely/graphviz-carried-1613/build/cmd/dot/dot \
     -Tsvg ~/git/graphviz-16.1.3/tests/2784.dot > src/layout/dot/__fixtures__/2784.native-16.1.3.svg
   ```

   `git diff` must show only the generator line and the header's two lines.
3. `w` and `h`: `d2u(cround(...)) | 0`, the arguments unchanged. The four viewBox values:
   `croundInt(...)`, the arguments unchanged.
4. Replace the comment on `fcvtzs.2d + xtn` with the 16.1.3 rule and why width prints -1.
5. Check that nothing mentions `croundNarrow32` in `src` or `test`.

## Interface contract

`export function d2u(v: number): number`: an integer in `[0, 4294967295]`; NaN gives 0.

## Acceptance criteria

- Given `d2u`, then 3.7 is 3, -1 is 0, 4294967295 stays, 4294967296 and Infinity are
  4294967295, and NaN is 0.
- Given a view of 3000000000 x 5000000000, when `emitSvgTag` runs, then the size is
  `-1294967296pt` x `-1pt` and the viewBox ends `2147483647.00 2147483647.00`.
- Given a margin of -2880000000, then the size is `0pt` x `0pt` and the viewBox is four times
  `-2147483648.00`.
- Given corpus 2784 on `dot`, then the header equals the new fixture:
  `422pt -1pt`, `0.00 0.00 422.00 2147483647.00`.
- Given the existing in-range header tests, then they pass unchanged.

## Quality bar

`npm run typecheck`; `npx vitest run src/util src/common src/render
src/layout/dot/ortho-failure-2784.test.ts` green.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the commit.
