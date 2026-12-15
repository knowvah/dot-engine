# Issue #357: notes

## Observation: one-object instrumented native build, no full rebuild

- **Context**: attributing sfdp divergences while the machine's load was over
  100 and no instrumented 16.1.3 build existed (the #356 `$BASE` was gone).
- **Finding**: an instrumented native layout plugin does not need a CMake build.
  1. Recompile the one C file with the carried build's own
     `CMakeFiles/<lib>.dir/flags.make` (`C_DEFINES`, `C_INCLUDES`, `C_FLAGS`;
     ThinLTO included).
  2. Swap the object into a copy of the static library (`ar r`, `ranlib`).
  3. Relink the plugin from its `link.txt`, with `-o` and the library path
     rewritten to `$TMPDIR`.
  4. Point a copied `GVBINDIR` (symlinks, plus a copied `config8`) at it.

  That takes about 1 s, and the carried tree is only read. The `GVTS` dumps
  (fprintf of `%a`) left output byte-identical. Kit:
  `plans/issue-357-corpus-1613-inputs/harness/probe/build-sfdp-dump.sh`.
- **Impact**: per-file C instrumentation for any `lib/*` code that a plugin
  links statically (sfdpgen, neatogen, fdpgen, ...). Check equivalence with
  the dump on before trusting it.
- **Confidence**: High

## Observation: lldb does not work headless here

- **Context**: tried breakpoints on `post_process_smoothing`.
- **Finding**: `DevToolsSecurity -status` reports that developer mode is
  disabled. `lldb -b` then waits on `process launch` for authorisation and
  never returns, and each attempt leaves a `debugserver` process to kill.
  The Release build has no debug info either.
- **Impact**: use the one-object rebuild above rather than a debugger.
- **Confidence**: High

## Observation: the port side of a dump goes in a bundle copy

- **Context**: adding the same dump points to the port without editing `src/`.
- **Finding**: `npm run build:js` writes `dist/index.js` unminified. Patch a copy
  of it by string anchors (`harness/probe/port-sfdp-dump.py`) and import it
  from a `.mjs` script outside the repository. A `.ts` script outside the repo
  cannot import `src/` (tsx resolves it as CJS: "Cannot find module
  `../common/html-string.js`").
- **Impact**: a fast A/B against native intermediate values. Anchors use the
  bundle's renamed identifiers (`dist4`, `moveNode2`), which can change on
  rebuild.
- **Confidence**: High

## Observation: a base-commit worktree needs the generated parser

- **Context**: gate 5, building the base bundle in a temporary worktree.
- **Finding**: `src/parser/dot.js` is generated and gitignored, so esbuild fails
  with `Could not resolve "./dot.js"`. Run `npm run parser:regen` in the
  worktree first.
- **Impact**: every queue mission's gate 5.
- **Confidence**: High

## Observation: both sides' libm round `pow(x, 2)` wrong on some near-ties

- **Context**: #257 (the sfdp triangle orientation).
- **Finding**: macOS libm `pow` and the port's ARM optimized-routines `armPow`
  each return the wrongly rounded square on some inputs within 0.005 ulp
  of a tie. Native is wrong at iteration 29 of K3; the port is wrong at
  iteration 143 of `2750`. So no correctly rounded `pow` matches native on
  every input.
- **Impact**: A1 stays irreducible for sfdp. An isotropic layout (a cycle)
  turns the drift into a rotation in `pcp_rotate`.
- **Confidence**: High
