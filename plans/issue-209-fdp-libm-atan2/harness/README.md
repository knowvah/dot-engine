<!-- SPDX-License-Identifier: EPL-2.0 -->

# Issue #209 harness

Offline tools that produced and checked `src/common/libm-atan2.ts`. They are
not part of the library or of `npm test`. Run every command from the repository
root; scratch files go under `$TMPDIR`.

## Prerequisites

- Python 3 with the pinned mpmath: `pip install -r plans/issue-209-fdp-libm-atan2/harness/requirements.txt`.
- A C compiler. The native results come from the build host's libm (macOS
  arm64 libSystem). Only the outputs are observed; the ruling on #209 forbids
  disassembling or tracing it.
- For gate 6, the carried 16.1.2 oracle (`test/corpus/oracle-paths.mjs`) and
  its plugin dir. `/tmp/ghl1612-carried-all` loses `config8` overnight;
  regenerate it with `GVBINDIR=/tmp/ghl1612-carried-all <dot> -c` first.

## The model against the correctly rounded value (AD-4 layers 1 and 2)

```sh
H=plans/issue-209-fdp-libm-atan2/harness
cc -O0 -o $TMPDIR/atan2-native $H/atan2-native.c
python3 $H/atan2-cr.py gen 100000 209 $TMPDIR/in.txt       # 30000 for the planning sample
python3 $H/atan2-cr.py cr $TMPDIR/in.txt $TMPDIR/cr.txt     # mpmath, correctly rounded
$TMPDIR/atan2-native < $TMPDIR/in.txt > $TMPDIR/native.txt
npx tsx $H/atan2-model.ts $TMPDIR/in.txt $TMPDIR/model.txt $TMPDIR/v8.txt
python3 $H/atan2-cr.py cmp $TMPDIR/in.txt $TMPDIR/cr.txt $TMPDIR/model.txt \
  $TMPDIR/native.txt $TMPDIR/v8.txt
```

`cmp` prints one mismatch count per pair of files. On `gen 100000 209` the
journal recorded model vs cr 0, cr vs native 361, native vs v8 9997.

## The unit-test fixture

`gen-vectors.py` writes `test/helpers/atan2-vectors.ts` from the planning
sample (`gen 30000 209`) and its native and V8 results:

```sh
python3 $H/atan2-cr.py gen 30000 209 $TMPDIR/s.txt
$TMPDIR/atan2-native < $TMPDIR/s.txt > $TMPDIR/s-native.txt
npx tsx $H/atan2-model.ts $TMPDIR/s.txt $TMPDIR/s-model.txt $TMPDIR/s-v8.txt
python3 $H/gen-vectors.py $TMPDIR/atan2-native $TMPDIR/s.txt $TMPDIR/s-native.txt \
  $TMPDIR/s-v8.txt test/helpers/atan2-vectors.ts
```

## Gate 6 (fdp layouts against native)

Build the base and head bundles (`npm run build:js`, then copy `dist/index.js`
to `$TMPDIR/issue209-base.mjs` and `$TMPDIR/issue209-head.mjs`), then:

```sh
GVBINDIR=/tmp/ghl1612-carried-all node $H/compare.mjs \
  $TMPDIR/issue209-base.mjs $TMPDIR/issue209-head.mjs <paths...>
```

The input selection and pass rules are in
[T2](../batch-2/T2-fdp-port-sites.md#gate-6-targeted-survey).

## Captured native output

`native/fdp.gv` is graphviz `tests/graphs/fdp.gv`; `native/fdp.fdp.xdot` is
the carried 16.1.2 oracle's
`GVBINDIR=/tmp/ghl1612-carried-all <dot> -Kfdp -Txdot native/fdp.gv`.
`src/layout/fdp/derive.branch.test.ts` reads both.
