# Decisions: issue #314

## Auto-confirmed (unattended)

Taken by the planner under `--unattended`; each carries the rejected options and
the evidence so the maintainer can audit it.

### AD-1: native runs with the corpus root as its working directory

- **Question:** where does native resolve a relative image name?
- **Options:** (A) `cwd` = corpus root (`tests/`); (B) `cwd` = the input's own
  directory, as #314 first suggested; (C) pass `-Gimagepath=<dir>`.
- **Decision:** A, for every native render of a corpus input under
  `test/corpus/`. The input path stays absolute.
- **Evidence:** [harness/planning.md](harness/planning.md#native-output-by-working-directory-svg-carried).
  B gives the repo-root render for `graphs-nul_val`, `graphs-val_nul` and
  `graphs-user_shapes`, whose names (`graphs/jcr.gif`,
  `imagepath_test/image_dir/image.jpg`) are relative to `tests/`. For every
  top-level `tests/*.dot` input, A and B are the same. C changes the input:
  `Gvimagepath` sends a relative name only through the list (`utils.c:safefile`).
  A graph's own `imagepath` overrides `-G`, and the port would need the same
  attribute injected.
- **Consequence:** 15 ids change native output; every other input renders the
  same (T4 checks the smoke ids byte for byte).

### AD-2: the port worker gets a sizer in the harness, not size readers in `src/`

- **Question:** how does the port learn an image's size, being a browser library
  with no files?
- **Options:** (A) a harness-side `ImageSizer` (`test/corpus/corpus-image-sizer.ts`)
  that each `render-one*.ts` registers before rendering, as #314's merged #226
  comment proposes; (B) port `gvusershape.c`'s size readers into `src/` and
  size from resolver bytes; (C) accept the five as divergences.
- **Decision:** A. `src/` does not change.
- **Evidence:** the port's contract (AD3 in `src/gvc/usershape.ts:1-14`) is a
  caller-injected sizer. The readers are inventoried `absent`, `gap=0`
  (`functions.tsv`, `lib/gvc/gvusershape.c` rows 179-664). With a sizer the
  port equals native on all 15 ids
  ([planning](harness/planning.md#port-with-a-sizer-vs-native-from-the-corpus-root)).
  B changes the library API, which is not this issue. C would record a
  divergence the port does not have.
- **Consequence:** the sizer ports C's reader logic in test code, carrying
  `@see lib/gvc/gvusershape.c:<fn>` tags.

### AD-3: which readers, and what an unread type does

- **Decision:** port `png_size`, `gif_size`, `jpeg_size` and `svg_size` (with
  `svg_units_convert`, `find_attribute`, `get_int_lsb_first`/`msb_first`) every
  branch. Pick the reader with `imagetype` from `src/gvc/image-type.ts`. Any
  other type, `FT_NULL` included, **throws** a message that names the file and
  the type. The port worker then prints `__RENDER_ERROR__` and the row is loud.
- **Rejected:** all nine readers (bmp, ico, webp, ps, pdf have no corpus image,
  and `ps_size` sets `dpi = 72`, which a pixel sizer cannot express); returning
  null for an unread type (the port would then warn ENOENT where native renders:
  a silent wrong verdict).
- **Evidence:** the corpus images are png, jpeg, gif and svg only (planning
  table). No input uses `epsf`.

### AD-4: salt every native cache path with the invocation

- **Question:** caches written with the repo-root working directory would keep
  the old renders and the five ids' failure records.
- **Options:** (A) one constant segment in `oracleCacheRoot`
  (`<cache>/dot-engine/oracle/<NATIVE_INVOCATION>/<kind>/<sig>`), which
  invalidates outputs, failures and draws once; (B) a read-side filter that drops
  failure records naming a missing file; (C) tell the maintainer which files to
  delete.
- **Decision:** A, `NATIVE_INVOCATION = 'cwd-corpus-root'`. Explicit cache
  env overrides (`ORACLE_CACHE`, `XDOT_ORACLE_CACHE`, …) stay verbatim.
- **Evidence:** B cannot find `1879`'s record, whose first line is a font
  warning ([planning](harness/planning.md#native-caches-that-hold-the-old-invocation)).
  C is a manual trap: a forgotten stale output shows 10 false divergences.
- **Cost, stated for the maintainer:** the next full survey re-renders native
  once, including the recorded native timeouts (`oracle-env.ts:66-70` puts these
  at about 2 h). #272 (keying caches by patch set) adds its own segment later
  and does not conflict.

### AD-5: no committed parity data changes; the roster tolerates both states

- **Decision:** do not edit `parity*.json`, `*-parity*.json`, `PARITY-*.md` or
  the accepted registries. The maintainer's full survey over the queue branch
  rewrites them. Move `1879 2619 2821_0 2821_1 2821_2` out of the render-skip
  roster into a `#314` roster whose test accepts `oracle-error` (committed
  today) or `conformant` (after the survey), and nothing else. Update
  `docs/known-divergences.md` to match.
- **Evidence:** the queue rules forbid the full survey in a mission. The existing
  test tolerates the 7 `RENDER_SKIP_ADMITTED` ids before the survey in the same
  way (`known-divergences-examples.test.ts:190-206`).

## File table

| File | Action | Task |
|---|---|---|
| `test/corpus/oracle-env.ts`, `oracle-env.test.ts` | Modify | T1 (salt) |
| `test/corpus/{survey,dot-walk,json-walk,map-walk,plain-walk,xdot-walk,format-walk,engine-walk,attribute-divergence,carried-selfcheck,oracle-error-classifier,probe-fixture,zz-rebucket-tmp}.ts` | Modify | T1 (cwd) |
| `test/corpus/{capture-native,bench}.mjs` | Modify | T1 (cwd) |
| `test/corpus/native-cwd.test.ts` | Create | T1 (fitness test) |
| `test/corpus/README.md` | Modify | T1, T2 (one section) |
| `test/corpus/corpus-image-sizer.ts`, `.test.ts` | Create | T2 |
| `test/corpus/render-one{,-dot,-json,-map,-plain,-xdot}.ts` | Modify | T2 |
| `test/corpus/known-divergences-examples.test.ts` | Modify | T3 |
| `docs/known-divergences.md` | Modify | T3 |
| `plans/issue-314-native-cwd-images/**`, `plans/decision-journal.md`, `.agent-notes/issue-314.md` | Create/Modify | T4 |

Not touched: `src/`, `docs-site/<locale>/` (the queue's earlier docs missions
left translations to their own process), `test/golden/gen-*-refs.ts` (golden
fixtures, not corpus inputs), `test/tools/` (fuzz, probe).

No new packages, env vars or data migrations.

## Operational readiness

- **Observability:** N/A. This is test tooling with no runtime surface. The
  signal is the walk verdicts.
- **Rollback:** Reversible (revert the commit; the salted cache dir is simply
  unused afterwards).
- **Scale:** one extra `parse` per port render in the workers (to read
  `imagepath`), plus file reads only for inputs that name an image.
- **Failure modes:** (1) a corpus image of an unread type: the worker throws,
  and the row is a loud port error (AD-3). (2) A walk computing its root
  differently from the worker: the fitness test pins both to
  `CORPUS_ROOT ?? ORACLE_CORPUS_ROOT`. (3) A stale cache: AD-4.
- **Compatibility:** no API, schema or published contract changes. The cache
  layout changes for local caches only.
