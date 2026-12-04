# Planning measurements (base `dec817f0`, 2026-12-03)

## Baseline

- `npm run typecheck`: exit 0.
- `npm test`: 637 files, 16439 tests passed.
- No `lint` script exists.

## The ruling's probe ([probe.gv](probe.gv), [port.mts](port.mts))

`digraph { ordering=bogus; a -> b }`

| build | rc | stdout | stderr / reported |
|---|---|---|---|
| native 16.1.2 carried, `GVBINDIR=/tmp/ghl1612-carried`, `-Tsvg` | 1 | 0 bytes | `Error: ordering 'bogus' not recognized.` |
| native 16.1.1 carried, `GVBINDIR=/tmp/ghl1611-carried`, `-Tsvg` | 1 | 1306 bytes | the same line |
| port `renderSvg(src, 'dot')` | n/a | 1294 bytes, 2 nodes | `console.error`: `Error: ordering 'bogus' not recognized.` |
| port with `agseterrf(h)` | n/a | (drawing) | `h` receives `"Error"`, `": "`, `"ordering 'bogus' not recognized.\n"` |

Native: `dot -V` = `graphviz version 16.1.2 (20261121.0218)`; both plugin dirs had `config8`.

## C facts (carried 16.1.2 source)

- `agreseterrors` callers: `cmd/dot/dot.c:71` and `:75` (the render skip,
  upstream `19b33b581` "dot: fix: skip rendering when layout has failed"), and
  `cmd/gvedit/csettings.cpp:405` (the Qt GUI). Defined at
  `lib/cgraph/agerror.c:185`. No function under `lib/` or `plugin/` calls it,
  so libgvc's `gvLayout` + `gvRender` still render after a layout error.
- The issue's ruling says `dot.c` is the "sole caller". That is true of the
  library and of `dot`; gvedit is a second command-line program. The docs
  wording must say "no library function calls it", not "only `dot.c`".
- `dot.c`'s `gvPluginsGraph` branch (`:61-62`, `-P`) renders unconditionally;
  irrelevant to the port.

## #297 classification check (ruling step 2), on the committed registries

- `test/corpus/parity.json` (`oracleVersion` 16.1.2): `oracle-error` 44. All
  34 render-skip survey ids are `oracle-error` with the first error as
  `errMsg`. The other 10 oracle errors are not render-skip rows.
- The 7 ids #298 admitted (`2745`, `2746`, `2761`, `2761_1`, the three `tree-*`)
  are absent from `parity.json` and `applicable` in `corpus-manifest.json`;
  they enter at the next full survey.
- Engine ids: `oracle-errors-twopi.json` holds `2095`; `oracle-errors-fdp.json`
  holds `1221`, `1767`, `2721`, `graphs-b53` (class `native-crash`).
  `parity-fdp.json`, `json-parity-fdp.json`: those four `oracle-error`;
  `parity-twopi.json`, `json-parity-twopi.json`: `2095` `oracle-error`.
- Accepted registries: `accepted-divergences-json.json` names `2095`, `1767`,
  `graphs-b53` only with `engine: "sfdp"` (where they still render). No
  accepted entry keys on a render-skip (id, dot) or (id, its engine) pair.
