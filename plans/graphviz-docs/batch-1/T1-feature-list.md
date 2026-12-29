<!-- SPDX-License-Identifier: EPL-2.0 -->
# T1 (#471) — docs: list every Graphviz feature dot-engine has, with status and evidence

## Task

Build one catalog of features, read from the code and not from any documentation: attributes and their values, shapes, arrows, styles, HTML-like tags and their attributes, DOT syntax, layout engines, output formats, and dot-engine's own additions (LaTeX labels, `<MATH>`).

The sources are the graphviz 16.1.3 C source with the carried patches, and dot-engine's `src/`. Each feature gets a status:

- **works**: same behaviour as Graphviz
- **partial**: some values, engines or outputs are missing
- **ignored**: accepted, no effect
- **throws**: raises `UNSUPPORTED_FEATURE`
- **removed**: Graphviz itself no longer has it

The catalog later drives the page list, the A–Z index and the tests, so that no feature is left undocumented.

## Notes for the executor

Output interface (consumed by T2, T5–T11): `FeatureEntry` in [decisions.md](../decisions.md#catalog). Leave `assets` empty and `topic` null; T2 fills them.

Find names by reading the readers (`agattr*`, `agfind*attr`, `agget`, `late_*`, `agxget`) and tables (`shapes.c` `Shapes[]`, `arrows.c` `Arrownames`/`Arrowmods`, `htmllex.c` attribute tables, `gvplugin_*`), not by grepping prose. A first grep found these names read by the C with no graphviz.org page: `DOTFONTPATH T0 _background _draw_ _hdraw_ _hldraw_ _ldraw_ _tdraw_ _tldraw_ aspect box clustercolor coords fixed inset label_float labelaligned odb phase svgid`. Several are noise (the site documents `_background` as `background.md`).

`fontpath`, `page` and `truecolor` have no quoted mention in `src/`. Confirm by render before calling them ignored. A status is about behaviour: mentioned in source is not proof that it works. Render with and without the feature in both the oracle (see CLAUDE.md, Verification; regenerate GVBINDIR if `config8` is gone) and the port.

Do not fix the port. File each bug found as an issue labelled `follow-up`.

## Write-set

- `docs-site/.vitepress/catalog/*.json`
- `docs-site/.vitepress/catalog/schema.ts`
- `test/docs/catalog.test.ts`
- `plans/graphviz-docs/findings/rejected-names.md`

## Read-set

- ~/git/sseely/graphviz-carried-1613/{lib,plugin}
- src/ (non-test)
- docs-site/guide/errors.md (UNSUPPORTED_FEATURE table)
- plans/port-catalog/README.md
- docs/adr/0011-latex-math-in-labels.md

Needs: nothing. Decisions: [decisions.md](../decisions.md).

## Acceptance criteria

- Given the catalog, when `catalog.test.ts` runs, then every entry matches the schema and ids are unique.
- Given an entry with status `works`, then its evidence names a render or a port `file:line`.
- Given a planted entry without evidence, then the test fails and names its id.

Done when:

- Every attribute the C reads or declares is in the catalog, or on a short list of rejected names with the reason.
- Shapes, arrow types, styles, colour schemes, HTML-like tags, engines and formats match the tables in the C source.
- Every entry has a status and evidence: a C `file:line`, plus a dot-engine `file:line` or a render.
- A test fails when an entry breaks the schema or an id is used twice.
- Port bugs found on the way have their own issues.

## Quality bar, observability, rollback

Gates in [README.md](../README.md#quality-gates). Observability: N/A, no new
observable operations. Rollback: reversible, by reverting the commit.

## Commit

`docs(catalog): list every graphviz feature with its status`
