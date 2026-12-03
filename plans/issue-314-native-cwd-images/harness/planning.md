# Planning measurements (#314), base `e099b939`

Oracle: carried 16.1.2, `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`,
`GVBINDIR=/tmp/ghl1612-carried` (config8 present, preflight `digraph{a->b}`
rendered). Corpus root `~/git/graphviz-16.1.2/tests` (`ORACLE_CORPUS_ROOT`).

## Baseline

`npm run typecheck` exit 0; `npm test` 637 files, 16448 passed. No lint script.

## Which corpus inputs name a file

26 manifest ids mention `image=`, `IMG SRC`, `shapefile=` or `imagepath=`:
`1879 2082 2352 2352_1 2352_2 2436 2619 2621 2636 2636_1 2636_2 2821_0 2821_1
2821_2 usershape graphs-inv_inv graphs-inv_nul graphs-inv_val graphs-nul_inv
graphs-nul_nul graphs-nul_val graphs-user_shapes graphs-val_inv graphs-val_nul
graphs-val_val imagepath_test-base`. No input uses `shape=epsf` or a `.ps` image.

## Native output by working directory (svg, carried)

| id | repo root | corpus root (`tests/`) | input's own dir |
|---|---|---|---|
| 1879 | 0 bytes (`No or improper image file`) | 720509 | = corpus root |
| 2619, 2821_0, 2821_1, 2821_2 | 0 bytes (same error) | renders | = corpus root |
| 2352, 2352_1, 2352_2, 2636, 2636_1, 2636_2, usershape | renders, warns, no `<image>` | renders with `<image>` | = corpus root |
| graphs-nul_val, graphs-val_nul, graphs-user_shapes | renders without the image | renders with it | **= repo root** (paths are relative to `tests/`) |
| 2082, 2436, graphs-inv_*, nul_inv, nul_nul, val_inv, val_val, 2621 | identical in all three | | |
| imagepath_test-base | syntax error in all three (a template) | | |

So the working directory must be the corpus root, not the input's directory
(AD-1): `graphs/user_shapes.gv` names `graphs/jcr.gif`, and
`graphs/val_nul.gv` names `imagepath_test/image_dir/image.jpg`, both relative
to `tests/`, as upstream's own test suite runs them.

## Port with a sizer vs native from the corpus root

[proto.mts](proto.mts) registers `setImageSizer` with the pixel sizes C's
readers give and compares with `compareSvg(..., 'deterministic')`:
**all 15 changed ids have 0 diffs** (`1879` included: 582 `<image>` on both
sides). Image files and the sizes C reads:

| file | type | C reader result (px) |
|---|---|---|
| `1879.png` | png | 10×10 |
| `2821.png` | png | 1×1 (native writes `width="0px"`: `(int)(1*72/96)`) |
| `2619.jpg` | jpeg, progressive, EXIF | 1×1 |
| `imagepath_test/image_dir/image.jpg`, `imagepath_test/imagepath_dir/image.jpg` | jpeg | 1058×794 |
| `graphs/jcr.gif` | gif | 100×97 |
| `EDA.svg`, `EDA_1.svg`, `EDA_2.svg` | svg, viewBox only `0 0 425.65 413.68` | 425×413 (viewBox, `(int)`) |
| `2636.svg`, `2636_1.svg` | svg, `width="100" height="100"` | 100×100 (unitless = `pt`) |
| `2636_2.svg` | svg, viewBox `10 10 10 10` only | 10×10 |
| `usershape.svg` | svg, `62pt`×`44pt` | 62×44 |

`graphs-nul_val` has `imagepath="imagepath_test/imagepath_dir/"` and
`image="image.jpg"`. C `safefile` (`lib/common/utils.c:safefile`, `findPath`)
then opens `imagepath_test/imagepath_dir/image.jpg`; the port's `findPath`
(`src/common/safefile.ts:69-77`, a documented deviation) asks the sizer for the
raw name `image.jpg`. The sizer must therefore do C's directory search itself,
with the root graph's `imagepath`. Without that the port warns
`Filename "image.jpg" is unsafe` and diverges (8 diffs).

## Committed verdicts today

- `parity.json`: `1879 2619 2821_0 2821_1 2821_2` are `oracle-error`; the other
  10 changed ids are `conformant` against an image-less native render.
- Format and engine walks take ids from the survey's conformant set, so the five
  are absent from them; the other 10 are conformant/pass in every walk.
- `test/corpus/known-divergences-examples.test.ts:99-105` pins the five as
  render-skip oracle errors, and `docs/known-divergences.md:1542,1555` lists
  them in the render-skip image row with a sentence pointing at #314.

## Native caches that hold the old invocation

`oracle-env.ts:oracleCacheRoot` (`<cache>/dot-engine/oracle/<kind>/<sig>`) is
the root of every native cache: output caches (survey, xdot, json, engine
walks; keyed by binary, GVBINDIR, mtime), failures and draws (keyed by
release, engine, format, id). The stale failure records for the five ids carry
first lines like `Warning: no value for width of non-ASCII character 195`
(1879), so no read-side filter on the message can find them (AD-4).
