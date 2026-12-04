# issue-299: render skip recorded as not ported

## Observation: agreseterrors has a second caller outside dot
- **Context**: Re-checking #299's ruling ("dot.c is the sole caller") on the
  carried 16.1.2 source.
- **Finding**: `agreseterrors` (`lib/cgraph/agerror.c:185`) is called from
  `cmd/dot/dot.c:71,75` and from the Qt GUI `cmd/gvedit/csettings.cpp:405`.
  No function under `lib/` or `plugin/` calls it. "Sole caller" holds only of
  `dot` among the library and `dot`; the accurate wording is "no library
  function calls it".
- **Impact**: Any doc or comment citing the ruling should use the library
  wording.
- **Confidence**: High

## Observation: the oracle-error class is spelled two ways, in two fields
- **Context**: Writing the render-skip ↔ registries test.
- **Finding**: `parity-<engine>.json` holds the class in `status`
  (`oracle-error`); `json-parity-*` and `map-parity-*` in `verdict`
  (`oracle-error`); `plain-parity-*` in `verdict` as `oracleError`. Planning
  notes had said parity/json/map use `verdict` and plain uses `status`.
- **Impact**: A cross-walk check must read the field and spelling per walk.
- **Confidence**: High

## Observation: the first stderr line is often a warning, not the error
- **Context**: Gate 6 survey of render-skip ids.
- **Finding**: On `2773`, `1332`, `2746`, `1323`, `1581`, `2825`, `2619_1`
  native 16.1.2 prints a warning before the layout error; compare the first
  `Error:` line, not stderr's first line.
- **Impact**: Survey scripts that key on stderr's first line misclassify.
- **Confidence**: High
