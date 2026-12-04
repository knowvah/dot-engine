# Planning smoke (2026-12-02, base `c00c50a2`)

Native: carried 16.1.2 `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`,
`GVBINDIR=/tmp/ghl1612-carried` (regenerated at planning: `config8` was gone).
Port: `npx tsx test/corpus/render-one.ts <abs path> dot`. `-Tsvg`. "equal" means
the svg diff is only the generator comment and the `<svg>` attribute line wrap.

| id | native exit / bytes | port exit / bytes | svg | first native stderr line | note |
|---|---|---|---|---|---|
| `2745` | 1 / 0 | 0 / 1840 | n/a (render skip) | `Error: trouble in init_rank` | port svg equals native **16.1.1**'s document; port prints no `trouble in init_rank` (audit #318 line `lib/common/ns.c:init_rank`) |
| `2760` | 139 / 0 | 0 / 4711 | n/a | `Warning: 00 was already in a rankset, deleted from cluster %1` | native SIGSEGV; upstream `xfail` |
| `2762` | 0 / 1376 | 0 / 1364 | equal | badly delimited number `0s` | stderr: native names the file, port says `input`; rankset warning cluster name `%1` vs empty (#225) |
| `2762_1` | 0 / 1431 | 0 / 1419 | equal | rankset warning | as above |
| `2764` | 0 / 3823 | 0 / 3811 | equal | badly delimited number `0H` | port lacks `port 0 unrecognized` warnings (#216) |
| `2764_1` | 0 / 3537 | 0 / 3525 | equal | `node Ho0er0est, port 0 unrecognized` | as above (#216) |
| `2870_3` | 0 / 3605 | 1 / 0 | port throws | (none) | `InternalError: … reading 'info'`; native 16.1.1 carried exits 139: #300's own input |
| `2746` | 1 / 0 | 1 / 0 | n/a | badly delimited number | port throws `reading 'x'`; stale `oracle-crash` |
| `2761` | 1 / 0 | 1 / 0 | n/a | rankset warning | port throws `reading 'info'`; stale `oracle-crash` |
| `2761_1` | 1 / 0 | 1 / 0 | n/a | rankset warning | as `2761` |
| `tree-doc-infosrc-record` | 1 / 0 | 0 / 3892 | n/a | `shortest.c:194: destination point not in any triangle` | stale `oracle-crash` (no signal) |
| `tree-doc-dotguide-structs` | 1 / 0 | 0 / 3889 | n/a | as above | stale `oracle-crash` |
| `tree-graphs-directed-structs` | 1 / 0 | 0 / 3889 | n/a | as above | stale `oracle-crash`; same failure as the applicable `graphs-structs` row |
| `test_2874` source 1 | 0 / 1382 | 0 / 1370 | equal | (none) | stderr equal (both empty) |
| `test_2874` source 2 | 0 / 1390 | 0 / 1378 | equal | (none) | stderr equal (both empty) |

Simulated enumeration with all 13 manual lines removed and nothing re-added:
1014 ids (unchanged), every one of the 13 `applicable` by `classify()`; no id
added, removed or renamed. Counts 982 → 995 applicable.

Baseline: `npm run typecheck` exit 0; `npm test` 632 files, 16317 passed;
`npx vitest run test/corpus test/docs` 27 files, 2893 passed. No lint script.
