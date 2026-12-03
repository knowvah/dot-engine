# issue-314: native cwd and the corpus image sizer

## Observation: corpus image names are relative to `tests/`, not to the input's directory
- **Context**: choosing native's working directory for corpus renders (#314).
- **Finding**: `graphs/user_shapes.gv` names `graphs/jcr.gif` and `graphs/val_nul.gv`
  names `imagepath_test/image_dir/image.jpg`: both relative to the corpus root
  (`~/git/graphviz-16.1.2/tests`), as upstream's test suite runs them. Running native
  from the input's own directory gives the repo-root (image-less) render for
  `graphs-nul_val`, `graphs-val_nul`, `graphs-user_shapes`. For top-level
  `tests/*.dot` inputs the two are the same. Every native spawn under `test/corpus/`
  now passes `cwd: <corpus root>`; `test/corpus/native-cwd.test.ts` enforces it.
- **Impact**: a new walker or tool that spawns native must pass the corpus root as
  `cwd` (the fitness test fails otherwise). A tool outside `test/corpus/` that
  renders corpus inputs natively is not scanned.
- **Confidence**: High (planning table, T4 survey).

## Observation: the port's `findPath` asks the sizer for the raw name
- **Context**: sizing `graphs-nul_val` (`imagepath="imagepath_test/imagepath_dir/"`,
  `image="image.jpg"`).
- **Finding**: C `safefile` opens `<dir>/<name>` for the first readable imagepath
  dir. The port's `src/common/safefile.ts:findPath` is a documented deviation: it
  calls the sizer with the raw `image.jpg`. So a host sizer must do C's imagepath
  search itself; `test/corpus/corpus-image-sizer.ts` does, with the root graph's
  `imagepath` read by a silent extra parse (`agseterrf(() => {})`, restored).
  Also: the port's `mkDirlist` uses `split(':')` (`a::b` → 3 dirs) where C's `tok`
  collapses separator runs (`a::b` → 2); unobservable in the port because only
  `dirs.length > 0` is used.
- **Impact**: any other host (plantuml-engine, the playground) that registers a
  sizer and wants native's imagepath behaviour has to search the dirs itself.
- **Confidence**: High.

## Observation: a stale native failure record need not name the missing file
- **Context**: AD-4, invalidating native caches written from the repo root.
- **Finding**: the recorded failure for `1879` starts with
  `Warning: no value for width of non-ASCII character 195`, not the image error, so
  no read-side filter on the message could find records caused by the old cwd. The
  fix is a cache path segment (`oracle-env.ts:NATIVE_INVOCATION = 'cwd-corpus-root'`).
- **Impact**: whenever native's invocation changes again (cwd, flags, env), bump
  `NATIVE_INVOCATION` rather than filtering records. The next full survey re-renders
  native once (including the recorded native timeouts, about 2 h).
- **Confidence**: High.

## Observation: a `git archive` base tree lacks the generated parser
- **Context**: building a base-commit tree in `$TMPDIR` to run base workers for a
  before/after survey (no worktree: that would write the main checkout's `.git`).
- **Finding**: `src/parser/dot.js` and `dot.d.ts` are generated and gitignored, so
  the archived tree fails with `ERR_MODULE_NOT_FOUND`. Copy
  `git ls-files --others --ignored --exclude-standard src` into it (valid when `src/`
  is unchanged between base and head) and symlink `node_modules`.
- **Impact**: any base/head worker comparison built the same way.
- **Confidence**: High.

## Observation: base workers under a symlinked path need the realpath
- **Context**: running `render-one-map.ts` from a tree under `$TMPDIR` (macOS
  `/var/folders` is a symlink to `/private/var/folders`).
- **Finding**: its `isMain` guard compares `argv[1]` with `import.meta.url` (a
  realpath), so through the symlink the worker exits 0 and prints nothing. Pass
  `$(cd <dir> && pwd -P)`. Already filed as #350.
- **Impact**: any survey that spawns workers from a `$TMPDIR` tree.
- **Confidence**: High.
