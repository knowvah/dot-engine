# Gate 6 survey: the doc's facts on native 16.1.2 carried (2026-12-03)

Native: `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot` (`graphviz
version 16.1.2 (20261121.0218)`), run from the repo root, `-Tsvg`, corpus root
`~/git/graphviz-16.1.2/tests` (paths from `corpus-manifest.json`).
`GVBINDIR=/tmp/ghl1612-carried` for dot, `/tmp/ghl1612-carried-all` for twopi
and fdp; both had `config8`.

## The ruling's probe ([probe.gv](probe.gv), [port.mts](port.mts))

| build | rc | stdout | reported |
|---|---|---|---|
| native 16.1.2 carried | 1 | 0 bytes | `Error: ordering 'bogus' not recognized.` |
| native 16.1.1 carried (`/tmp/ghl1611-carried`) | 1 | 1306 bytes | the same line |
| port `renderSvg` | n/a | 1294 bytes, 2 nodes | `console.error`: `Error: ordering 'bogus' not recognized.` |
| port with `agseterrf` | n/a | (drawing) | `"Error"`, `": "`, `"ordering 'bogus' not recognized.\n"` |

## One id per first-error row

"first stderr" is stderr's first line; "first error" is the first `Error:`
line, which is what the doc's table names (several inputs warn first).

| id | engine | rc | bytes | first stderr | first error |
|---|---|---|---|---|---|
| `1213-1` | dot | 1 | 0 | `Error: trouble in init_rank` | same |
| `2773` | dot | 1 | 0 | `Warning: syntax ambiguity - badly delimited number '1d' …` | `Error: in checkpath, all bounding boxes are below threshold` |
| `1314` | dot | 1 | 0 | `Error: Edge length 272931242864.483337 larger than maximum 2147483647 allowed.` | same |
| `1332` | dot | 1 | 0 | `Warning: Warning: no value for width of non-ASCII character 195. …` | `Error: in routesplines, Pshortestpath failed` |
| `2746` | dot | 1 | 0 | `Warning: syntax ambiguity - badly delimited number '300800000000000000000000000l' …` | `Error: in routesplines, Proutespline failed` |
| `2723` | dot | 1 | 0 | `Error: in routesplines, illegal values of prev 1 and next 1, line 340` | same |
| `1323` | dot | 1 | 0 | `Warning: flat edge between adjacent nodes one of which has a record shape …` | `Error: lost namespace1 vfsmount2 edge` |
| `1581` | dot | 1 | 0 | `Warning: Act_23 was already in a rankset, deleted from cluster G` | `Error: install_in_rank, line 1141: G %0 rank 9 i = 0 an = 0` |
| `2825` | dot | 1 | 0 | `Warning: B was already in a rankset, deleted from cluster cluster_outer` | `Error: rebuild_vlists: lead is null for rank 1` |
| `2516` | dot | 1 | 0 | `Error: Syntax error: non-space string used before <TABLE> in line 1` | same |
| `2619_1` | dot | 1 | 0 | `Warning: cell size too small for content` | `Error: No or improper image file="data/media/media/schoenfeld-liberman.ged/2619_1.jpg"` |
| `2095` | twopi | 1 | 0 | `Error: twopi: use of weight=0 creates disconnected component.` | same |
| `1221` | fdp | 1 | 0 | `Error: node "1" is contained in two non-comparable clusters "cluster_2" and "cluster_1"` | same |

Every row is rc 1 with 0 bytes and the first error the doc's table names.

Load note: `uptime` read 5.3 before the probe and 57 during this survey (another
process); the survey is 20 short native runs, and every result is a fixed error
path, not a timing.
