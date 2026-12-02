# Review follow-ups for the maintainer to file (issue #208)

The review of #208 found three latent differences from C in code the mission
did not change. The queue rules send such findings to GitHub (`follow-up`
issue, or a checklist line on the covering `file-audit` ticket). The review
session's permission mode declined `gh issue create` and `gh issue comment`, so
nothing was filed. The text below is ready to paste. Each site carries a
`// Code review:` comment.

## 1. New issue, label `follow-up`

No open `file-audit` ticket covers `lib/pack/pack.c`, and no open issue names
it (`gh issue list --state open --search "pack.c in:title,body"`: none).

Title: `pack.c: fillLine's Bresenham state and computeStep's NaN quotient are
doubles in the port, int in C`

Body:

```text
C: lib/pack/pack.c:fillLine
C: lib/pack/pack.c:computeStep

Found by the code review of #208 (not changed there; each site carries a `// Code review:` comment). Both are places where C holds a value in a 32-bit `int` and the port keeps a double. Neither was reached from DOT input in the review's probes, so no native comparison exists yet.

**1. `fillLine`: the Bresenham state is not int.** C (`lib/pack/pack.c:123-168`) has `int dx = x2 - x1`, `ax = abs(dx) << 1`, `sx = sgn(dx)` and int increments, so they wrap at 32 bits. The port (`src/layout/pack/poly-place.ts`, `fillLine`, `lineXDominant`, `lineYDominant`) converts the four end points with `croundInt` (saturating, as the oracle's `fcvtzs w` does) and then computes in doubles. With end points saturated at opposite extremes (`x1 = INT_MIN`, `x2 = INT_MAX`): C gets `dx = -1` and ends in one or two steps; the port gets `dx = 4294967295`, `Math.abs(dx) << 1 = -2`, `sx = +1`, and would step about 4.3e9 times. Reaching it needs cell coordinates of opposite sign beyond ±2^31 (a pinned component with huge coordinates, or ±inf). Two pinned-node probes at ±1e20 terminated; separately, `pos="1e300,0!"` with `pack=true` already loops in `fillRect` (cells beyond 2^53, so `x++` does nothing), which hides `fillLine` for that input.

**2. `computeStep`: a NaN quotient is not 0.** C has `root = (int)l1` (`pack.c:87-89`; the Release oracle compiles out `assert(d >= 0)`), which the oracle's `fcvtzs w` turns into 0 for NaN, so the step becomes 1. `computeStep` in `src/layout/pack/poly-place.ts` calls `d2i`, and `d2i(NaN)` is NaN (`src/util/math.ts`), so the step stays NaN. Its twin in `src/layout/pack/poly-pack.ts` already has `Number.isNaN(l1) ? 0 : d2i(l1)`. A NaN discriminant needs a component box with W < 0 and a large H (one axis all-nan since #208, the other tall), or an infinite extent. The local `grid()` in `poly-place.ts` (`Math.ceil(x / s)`, where C's `GRID` is `(int)ceil(x/s)`) is the same kind of difference.

**Probe path.** For 1: `fillLine` is exported for tests (`src/layout/pack/poly-place.branch.test.ts`); call it with `(INT_MIN, 0)` and `(INT_MAX, 0)` under a time limit, and look for a DOT input that reaches such cells (native `-Kneato -v5` prints the packing trace). For 2: with `bbs = [{ll:{x:2147483647,y:0}, ur:{x:-2147483647,y:1e8}}]`, `computeStep(bbs, 0)` in `poly-place.ts` returns NaN and `computeStep(1, bbs, 0)` in `poly-pack.ts` returns 1.
```

## 2. Checklist line for #324 (audit: `common/output.c`)

```text
- [ ] `printdouble` (`lib/common/output.c:66-74`, `%.5g`): `gfmt5` (`src/render/dot/xdot-ops.ts`) prints a negative zero as `0`; C's `%.5g` prints `-0`, and `printG5` (the plain writer) does so since #208. No `-0` was seen in native dot/xdot/json output in the #208 probes, so reachability is open. Probe: `gfmt5(-0)` against `printf("%.5g", -0.0)`; grep a dot/xdot sweep for `-0[, "]`.
```
