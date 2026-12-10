# Issue #209: a correctly rounded atan2 at fdp's port sites

## Observation: macOS libm atan2 is not correctly rounded everywhere
- **Context**: building `src/common/libm-atan2.ts` and checking it against the oracle
  host's libm as a black box (`plans/issue-209-fdp-libm-atan2/harness/atan2-native.c`).
- **Finding**: on random inputs (`atan2-cr.py gen N 209`) macOS arm64 `atan2` differs
  from the correctly rounded double by 1 ulp on 361 of 100,000 (0.36%); V8's
  `Math.atan2` differs from macOS on 9,997 of them. At fdp's port sites the head's
  logged arguments gave 16 such calls in 1,801 (tier A 282 + the slow ids 360 + tier B
  1,159): `tree-doc-infosrc-plugins`, `2621` ×3, `windows-clust4`, `share-clust4`,
  `windows-shells`, `share-proc3d`, `windows-KW91`, `2239`, `share-b106`, `share-b51`,
  `2620` ×4; and `2371` alone, 116 in 10,286 `initPositions` calls (1.1%). On each of
  the 132, 400-bit mpmath puts the model nearer the true value. #142's
  "175 of 175 correctly rounded" was a small sample.
- **Impact**: a correctly rounded model reduces the V8/Apple gap about 30-fold but is
  not an exact model of Apple; a row whose port-site call lands on one of these stays
  drift (AD-3, the ruling forbids fitting Apple's binary).
- **Confidence**: High (black-box outputs against mpmath at 400 bits).

## Observation: mpmath on a decimal string is not mpmath on the double
- **Context**: checking which of model and Apple is nearer the true `atan2` on logged
  calls printed as JavaScript decimals.
- **Finding**: `mpmath.mpf("-138.36771435267897")` at 400 bits is the decimal value,
  not the double it denotes; the error is far above an ulp of the result and flipped
  7 of 12 verdicts. `mpmath.mpf(float(s))` is the double.
- **Impact**: convert through `float()` (or read `%a` hex) before any 400-bit check.
- **Confidence**: High.

## Observation: recipe for the port-site argument log (AD-4 layer 3)
- **Context**: logging `(y, x)` at both sites without committing instrumentation.
- **Finding**: insert `(globalThis as any).__i209?.push([...])` at the sites, build
  the bundle (`npm run build:js`), copy `dist/index.js` to `$TMPDIR`, restore `src/`
  at once. A driver sets `globalThis.__i209 = []` before importing the bundle and
  renders one input per child process. JavaScript's shortest decimal round-trips, and
  macOS `scanf("%la")` accepts decimal, so the pairs feed `atan2-native.c` directly
  (print `%.17g` to compare as numbers). Inputs with `-Kfdp` runs over 120 s under load:
  `2621`, `2108`, `2371`, `tree-share-examples-world`, `*-root_twopi`.
- **Impact**: reusable for any libm call site (cos/sin at `tlayout.c:501-502`).
- **Confidence**: High.

## Observation: a row can equal native by cancelling libm misses
- **Context**: gate 6 of #209; `tree-doc-dotguide-compound` (fdp) equalled native on the
  base and lost one line on the head.
- **Finding**: on the base, V8's `atan2` missed Apple's at one port-site call, and the
  angles that fed the port placement's `cos`/`sin` happened to give native's bytes. With
  `atan2` correctly rounded, the next libm call that differs, `cos(-2.4855620199996644)`
  at `tlayout.c:initPositions` (port `tlayout-init.ts:placeWithPorts`), decides cluster0's
  `bb` x0. Injecting Apple's `cos`/`sin` into the head makes it native byte for byte.
- **Impact**: modelling one libm function can lose a conformant row while the model is
  exact on that row's calls; a partial model has no monotonicity guarantee. The same
  move turned six `drift-exonerated` rows (three `ldbxtried`, `b15`, `b51`, `plugins`)
  into different non-native layouts with the same diff counts. The maintainer accepted
  all seven as libm variance (ruling of 2026-12-10 on #209); the parity records needed no
  edit, since fdp compares at 0.5 (xdot, json) and 1 (map), far above the 1.6e-14 moved.
- **Confidence**: High (injection counterfactual).

## Observation: b15 and b51 hold a non-libm divergence on 16.1.2
- **Context**: injecting Apple's `cos`, `sin` and `atan2` at every fdp libm call site.
- **Finding**: `graphs-b15` (658 xdot lines) and `graphs-b51` (500) still differ from the
  carried 16.1.2 oracle; #142 found both byte-equal with native libm injected on 16.1.0.
  Golden `pt-issue-29-xagonu` and `pt-issue-18-bejusa` behave the same. Not traced.
- **Impact**: do not assume these rows are libm-only drift on 16.1.2.
- **Confidence**: Medium (counterfactual only; first differing value not located).

## Observation: `npm run docs:i18n-hashes` does not refresh a page's `sourceHash`
- **Context**: T3 of #209, refreshing the 23 translated `divergences.md` pages after
  editing `docs/known-divergences.md`.
- **Finding**: `--write-hashes` writes only the gitignored banner map
  `docs-site/.vitepress/i18n-hashes.json`; the front-matter `sourceHash` stays old and
  `docs:i18n-status` keeps reporting the page stale. The value comes from
  `node scripts/i18n-hash.mjs docs/known-divergences.md`, written into each page by hand.
- **Impact**: mission briefs that say "refresh `sourceHash` with `docs:i18n-hashes`"
  mean that manual step; check `stale pages: 0` afterwards.
- **Confidence**: High (script source, `scripts/docs-i18n-status.mjs:8-11,153`).

## Observation: `process.exit` after `process.stdout.write` truncates a piped render
- **Context**: review of #209; the gate-6 script `harness/compare.mjs` renders the port
  in a child (`--render`) and reads its stdout through `spawnSync`.
- **Finding**: `process.stdout.write(big); process.exit(0)` delivers only the first
  65,536 bytes through a pipe on this host (exit status 0, no error). Every port render
  above 64 KB was compared truncated: 13 tier-B rows (`b29`, `b36`, `b102`, `b106`,
  `b124` copies) read as "still differing, structure=false" while both base and head
  equal native. `share-b106` meets an AD-3 `atan2` call and still equals native, so a
  port-site miss does not always reach the output. Fixed by letting the child end on its
  own. The same two lines are in `plans/issue-142-fdp-bb-drift/harness/compare.mjs` and
  `plans/issue-189-sgd-libm-hypot/harness/compare.mjs` (archives, not edited): their
  recorded counts for renders above 64 KB are suspect. `test/tools/bd-job.ts` exits in
  the write callback and is not affected.
- **Impact**: a child that writes a large result to stdout must not call
  `process.exit` before the write drains (exit in the write callback, or not at all).
  A truncated render looks like a structural divergence, not an error.
- **Confidence**: High (reproduced; re-scored rows against the carried 16.1.2 oracle).
