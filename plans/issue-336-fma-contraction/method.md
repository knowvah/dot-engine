<!-- SPDX-License-Identifier: EPL-2.0 -->

# Method: deciding and porting one ledger row

A ledger row is one operator in the C source: file, function, line, column, kind
(`fma`, `min`, `max`), type, the line's text, and a machine-made guess at the port
symbol (`port_hint`, sometimes wrong or empty). Fill the last three columns.

## Dispositions

| Value | Meaning | `port` | `note` |
|---|---|---|---|
| `already` | fused, or on the helper, before this mission | `file:symbol` | |
| `fused` | changed here to `fma`/`fms`/`fmaf` | `file:symbol` | |
| `minmax` | changed here to the helper | `file:symbol` | |
| `exact` | product is always exact (AD-4) | `file:symbol` | the constant |
| `vector` | unfused main loop, fused tail (AD-2) | `file:symbol` | address read |
| `emulated` | same result another way (`matrix-ops.ts:maxAbs`: `>` skips a NaN as `fmax` does) | `file:symbol` | |
| `no-port` | the port has no such code | | why |

`port` is relative to `src/`. Check `already` rows too: the operand order can be
wrong. When C inlines one function in several port places, fix all of them and name
the first; list the others in the note.

## Which product is fused

clang looks at the two operands of each `+` or `-` and takes the **left** product
if there is one, else the right one:

| C | Port |
|---|---|
| `a*b + c` and `c + a*b` | `fma(a, b, c)` |
| `a*b + c*d` | `fma(a, b, c * d)` |
| `a*b - c*d` | `fma(a, b, -(c * d))` |
| `a*b - c` | `fma(a, b, -c)` |
| `c - a*b` | `fms(a, b, c)` |
| `a*b + c*d + e` | `fma(a, b, c * d) + e` |
| `x += a*b` | `x = fma(a, b, x)` |

Only products inside the same expression fuse. `t = a*b; s = t + c;` does not, and a
cast to another float type between the two breaks it. A row's `col` is the column of
the `+`, `-`, `+=` or `-=`, or of the macro name (`DIST`, `P2PF`) that holds it.
When in doubt compile the statement alone:
`cc -O2 -S -emit-llvm -o - probe.c | grep fmuladd`.

## Reductions (AD-2)

For `sum += a[i] * b[i]` inside a loop, read the linked image:
`objdump -d --no-show-raw-insn <dylib>`. `lib/common` and `lib/label` are in
`build/lib/gvc/libgvc`, dot in `libgvplugin_dot_layout`, the other engines in
`libgvplugin_neato_layout`, pathplan in `libpathplan`. `.o` and `.a` files are
bitcode. `fmul` followed by a chain of scalar `fadd` is the unfused main loop; its
width is the number of lanes. Follow `src/layout/neato/lu.ts:luDot`.

## Tests (write them first)

1. Copy the C statement into a scratch C file under `$TMPDIR`, `cc -O2`, and print
   `%.17g` (or `%a`) for random full-precision inputs of realistic size.
2. Keep an input where the fused and the two-rounding results differ. Round
   numbers never differ; about 1 in 1e5 random inputs does for a single sum, more
   when terms cancel. Search with the C program.
3. Pin the port function on that input with `toBe` on native's value. It must fail
   before the change. Test through the exported function; do not export a private
   one only for a test if a public caller reaches it.
4. One such test per changed port function, not per row. For a row that only
   changes on NaN (`minmax`), one NaN test per changed file is enough.

Say in the test's comment which C lines produced the values.

## After each task

```sh
npm run typecheck && npx vitest run <touched dirs>
node plans/issue-336-fma-contraction/harness/check-ledger.mjs T<n>
npx esbuild src/index.ts --bundle --format=esm --outfile=$TMPDIR/head336.mjs
node plans/issue-336-fma-contraction/harness/compare.mjs \
  $TMPDIR/base336.mjs $TMPDIR/head336.mjs \
  plans/issue-336-fma-contraction/harness/probe-jobs.txt | grep -v 'head=0 lost=0'
```

The last command prints nothing when every probe equals native. `compare.mjs` exits 1
when a job loses a line, has more differing lines than the base, or fails. It does not
compare warnings. Run `npm run parser:regen` first if `src/parser/dot.js` is missing.

`base336.mjs` is the bundle of the base sha, built the same way from an extracted tree:

```sh
mkdir -p $TMPDIR/base-tree && git archive <base sha> | tar -x -C $TMPDIR/base-tree
ln -s "$PWD/node_modules" $TMPDIR/base-tree/node_modules
(cd $TMPDIR/base-tree && npm run parser:regen \
  && npx esbuild src/index.ts --bundle --format=esm --outfile=$TMPDIR/base336.mjs)
```

Gates 5 and 6 use the same two trees; `npm run build:js` (copy `dist/index.js`) gives
the bundle that is published and is the one to use there.

## After an oracle upgrade

The site list, the ledger's line numbers and the two baselines hold for graphviz 16.1.3.

1. Point `test/corpus/oracle-paths.mjs` at the new carried build and run the preflight:
   `/tmp/ghl*` is wiped overnight, and a missing `config8` comes back with
   `GVBINDIR=<dir> <dot> -c`.
2. `python3 harness/fma-sites.py <workdir> > sites.tsv`. It prints the oracle, its
   version and the compiler; an older compiler can contract differently.
3. `node harness/compare-sites.mjs sites.tsv`. It matches sites by file, function, kind
   and text, and lists what was added or is gone. Decide those rows as above and
   replace the line numbers of the moved ones.
4. Read the disassembly of every `vector` row again; its width is the compiler's choice.
5. Build the base bundle and make the baselines again:
   `compare.mjs base base probe-jobs.txt > baseline-probes.txt`, then the same with
   `corpus-jobs.txt` into `baseline-corpus.txt`, at a load below 12.

## Traps

- The port often computes in another frame (SVG y down) or folds two C steps into
  one. Fuse in C's frame and order, then convert; `fma(a, b, -c)` is
  `-fma(-a, b, c)`, so a plain sign flip is safe.
- The port sometimes splits one C statement over two functions
  (`poly-gencode.ts:vertexScale` multiplies, the ring code adds). The fusion needs
  both operands in one place.
- Functions stay under the complexity hook's limits (30 lines, complexity 10, 500
  lines per file).
- `fma` already handles infinities. Do not add guards at call sites.
