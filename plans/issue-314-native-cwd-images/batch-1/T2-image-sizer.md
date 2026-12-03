# T2: size corpus images for the port as native does

**Agent:** inline. **Depends on:** none (rows become observable with T1).
**Commit:** `test(corpus): size corpus images for the port as native does`.

## Context

The port takes image sizes from a caller-injected `ImageSizer` (pixels; the
port converts with `(int)(px * 72 / dpi)`, `src/gvc/usershape.ts:122-148`). The
corpus workers register none, so every image is "missing" on the port side.
With the right sizes the port equals native on all 15 changed ids
([planning](../harness/planning.md#port-with-a-sizer-vs-native-from-the-corpus-root)).
AD-2 puts the sizer in the harness, and AD-3 limits it to the readers the
corpus needs and makes it loud on anything else.

## Task

Create `test/corpus/corpus-image-sizer.ts`. Every ported function carries
`@see lib/gvc/gvusershape.c:<fn>` or `@see lib/common/utils.c:<fn>`. Port every
branch of each (C at `~/git/graphviz-16.1.2/lib/gvc/gvusershape.c:179-512` and
`lib/common/utils.c:233-305`):

1. **Lookup, as `safefile` + `findPath`.** Given the corpus root, the root
   graph's `imagepath` and a name:
   - an empty name gives null;
   - a non-empty `imagepath` (split on `:` like `mkDirlist`) with a relative
     name tries `<dir>/<name>` for each dir in order, relative to the root, and
     takes the first readable one. If none is readable the result is null;
   - otherwise use `<root>/<name>` (or the name itself if absolute).
   An unreadable result gives null, so the port prints its own ENOENT warning
   as native does. `GV_FILE_PATH` and `SERVER_NAME` are not modelled; the
   port's `safefile` does not model them either (`src/common/safefile.ts:79-85`).
2. **Type.** Use `imagetype` from `src/gvc/image-type.ts` (already the port of
   `gvusershape.c:imagetype`) on the file bytes.
3. **Readers.** Port `png_size`, `gif_size`, `jpeg_size` and `svg_size`, with
   `get_int_lsb_first`, `get_int_msb_first`, `svg_units_convert` (C `round`
   is half away from zero, not `Math.round`) and `find_attribute`. Keep C's
   results on short or failed reads (`us->w`/`h` stay 0 from `calloc`).
   `jpeg_size`'s `agwarningf("Parsing of \"%s\" failed")` branch has no port
   equivalent: throw an error with that text, so the row is loud.
4. **Unread types** (every other `ImageType`, `FT_NULL` included): throw
   `corpus-image-sizer: <name> is <stringtype>, which this sizer does not read`.
5. `makeCorpusImageSizer(root, imagepath, readFile?)` returns the `ImageSizer`.
   Inject `readFile` for the tests. Also add `registerCorpusImageSizer(source)`:
   it parses the source with the public `parse` (`src/index.ts:136`), reads
   `g.attrs.get('imagepath')` (C reads the root graph's attribute in
   `graph_init`; the port does the same in `src/common/graph-init.ts:288-290`),
   and calls `setImageSizer`. Its root is
   `process.env.CORPUS_ROOT ?? ORACLE_CORPUS_ROOT`.
6. Make each worker `test/corpus/render-one.ts`, `render-one-dot.ts`,
   `render-one-json.ts`, `render-one-map.ts`, `render-one-plain.ts` and
   `render-one-xdot.ts` call `registerCorpusImageSizer` with the input bytes
   before rendering, inside the existing `try`, so a sizer throw becomes
   `__RENDER_ERROR__`.
7. `test/corpus/README.md`: one short section, "Images": the workers size
   images as native does (link this module).

## Tests (`test/corpus/corpus-image-sizer.test.ts`, inline bytes only)

`npm test` must not read the graphviz checkout. Build each case's bytes in the
test, and add one case per branch:

- png: 24-byte header → w/h; truncated → 0×0.
- gif: lsb width/height; truncated → 0×0.
- jpeg: standalone markers skipped; `0xff` fill skipped; `0xc0` and `0xc2`
  frames; a length-skipped APPn segment before the frame; truncated after a
  marker (0×0); the parse-failure branch throws its text.
- svg: `width`/`height` with each unit (`in px pc pt cm mm`), unitless (=`pt`),
  an unknown unit (0), `viewBox` only, `viewBox` then `width` on a later line
  (C's line-end rule), width only with a `viewBox` (soft height), `'`-quoted
  values, attributes split across lines, a value whose product lands on `.5`
  (for example `2px` → `round(1.5)` = 2), then a truncating `(int)` of a
  fractional `viewBox` (`425.65` → 425). Implement `round` half away from zero
  as C does. For the non-negative sizes C accepts (it `assert`s `w >= 0`), this
  equals `Math.round`, so no test can tell them apart; journal that.
- lookup: empty name; absolute name; relative name with no `imagepath`;
  `imagepath` with two dirs where only the second has the file; `imagepath` set
  and file absent (null); a `readFile` that throws ENOENT (null).
- type: an unread type throws the message with the name and `stringtype`.
- `registerCorpusImageSizer` on `graph G { imagepath="a:b" … }` passes `a:b`.

Name the planning sizes as constants where a test uses them (no magic numbers).

## Write-set

`test/corpus/corpus-image-sizer.ts`, `test/corpus/corpus-image-sizer.test.ts`,
the six `test/corpus/render-one*.ts`, `test/corpus/README.md` (its own
section, after T1's).

## Read-set

`~/git/graphviz-16.1.2/lib/gvc/gvusershape.c:120-512,695-863`,
`~/git/graphviz-16.1.2/lib/common/utils.c:195-305`, `src/gvc/usershape.ts`,
`src/gvc/image-type.ts`, `src/common/safefile.ts`,
`src/common/graph-init.ts:280-295`, `test/corpus/render-one*.ts`,
[harness/proto.mts](../harness/proto.mts),
[decisions.md#ad-2](../decisions.md), [#ad-3](../decisions.md).

## Interface contract (consumed by T4's survey)

```ts
export function makeCorpusImageSizer(
  root: string, imagepath: string | undefined,
  readFile?: (path: string) => Uint8Array,   // throws when unreadable
): ImageSizer;                               // (name) => { w, h } | null
export function registerCorpusImageSizer(source: string | Uint8Array): void;
```

## Acceptance criteria

- Given each planning image (`harness/planning.md` table), when the sizer reads
  it from the corpus root, then it returns that table's pixel size (T4 checks
  the real files; the unit tests check the bytes).
- Given `graphs/nul_val.gv`'s `imagepath` and the name `image.jpg`, when sized,
  then the result is `imagepath_test/imagepath_dir/image.jpg`'s 1058×794.
- Given a name no lookup finds, when sized, then null, and the port prints
  `No such file or directory while opening <name>` as before.
- Given an image of an unread type, when a worker renders, then it exits 1 with
  `__RENDER_ERROR__ corpus-image-sizer: …`.
- Given an input that names no image, when a worker renders, then its output is
  byte-identical to the base worker's (the sizer is never called).

## Quality bar

Gates 1, 2 and 4 green. No `any`. Test helpers stay local to the test file
unless a second test needs them.

**Observability:** N/A, no new observable operations.
**Rollback:** Reversible (revert).
