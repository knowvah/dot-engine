# T5: agnameof

## Context

`agnameof` returns the recorded name, else the text, else `%<id>` in a static
buffer. The port prints two different `%N` names where C prints one twice, reads
`Graph.name` (empty for a nameless root) where C prints `%1`, and calls an API
graph's `%` names nameless (#286).

## Task

1. `cgraph-ops.ts`: a helper for several names in one message (AD-5), beside
   `agNameOf`. It takes the objects in C's argument order.
2. Use it, or record in the journal why C's site cannot hold two nameless
   objects, at every port site whose C call has two or more `agnameof`:

   | Port | C |
   |---|---|
   | `common/subst.ts` (`\G \N \E \T \H`) | `labels.c:strdup_and_subst_obj0` |
   | `common/make-label.ts` | `labels.c:make_label` |
   | `common/nodeinit.ts` | `shapes.c` (size too small) |
   | `common/postproc.ts` | `postproc.c` (lost edge) |
   | `common/splines-routespl.ts` | `routespl.c:542` |
   | `common/multicolor.ts` | `splines.c`, `emit.c` edge messages |
   | `layout/neato/{splines,multispline}.ts`, the `pos` messages | `neatosplines.c`, `multispline.c`, `neatoinit.c` |
   | `layout/dot/{compound,cluster,mincross-build}.ts` | `compound.c`, `cluster.c:307`, `mincross.c:1141` |
   | `layout/fdp/{cluster-edges,derive}.ts` | `utils.c:807-847`, `fdpgen/layout.c:420` |

   Where C saves a name before the next call, check which value it prints.
3. `subst.ts` reads a graph's name through `agNameOf` (g01, b05).
4. `clust-map.ts`: a cluster is nameless when its name is static, not when it
   starts with `%` (#286). Its map keys stay as they are (b07).

## Write-set

`src/model/cgraph-ops.ts`, `src/common/clust-map.ts`, the port files in the
table, their tests, `src/common/agnameof-static.test.ts` (new).

## Read-set

[../decisions.md](../decisions.md) AD-5, AD-6; `lib/cgraph/id.c:139-170`; each C
site in the table; `lib/common/utils.c:fillMap`; `harness/api/`.

## Interface input

`IdMap.holds` (T1).

## Acceptance (Given/When/Then)

- Given n05, b01, b02, b04, b05, b06, b08 and g01, when rendered, then each
  format and stderr equal native.
- Given b03, then stderr equals `harness/native/dot-b03-htmlerr.err`.
- Given the graph of `api-names.c` built with `createGraph`, when laid out with
  `compound=true`, then no `Two clusters named` warning names `%a` or `%b`.
- Given two nameless clusters from a parse, then the warning still prints (b07).
- Given named objects only, then no message changes.

Quality bar: TDD; typecheck and unit tests green. Observability: N/A, no new
observable operations. Rollback: reversible.
Commit: `fix(T5): print nameless objects as agnameof does`.
