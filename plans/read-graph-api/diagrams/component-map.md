# Component map

Proposed state after this mission. New parts are marked `<<new>>`.

```plantuml
@startuml
skinparam componentStyle rectangle

[dot-explorer\ndata worker] as worker

package "@knowvah/dot-engine" {
  [parse] as parse
  [src/api/read-graph.ts] as reader <<new>>
  [nodeAttr\nsrc/common/attr-get.ts] as attr
  [Graph, Node, Edge\n(private)] as model
}

package "test/read-graph" {
  [dump.c] as dump <<new>>
  [expected.json] as expected <<new>>
  [oracle.test.ts] as test <<new>>
}
[Graphviz 16.1.3\npatched build] as gv

worker --> parse : 1. file text
worker --> reader : 2. parsed graph
parse --> model : builds
reader --> model : reads, never writes
reader --> attr : resolves node defaults
dump --> gv : links to its libraries
dump --> expected : written by hand-run script
test --> expected : compares with
test --> reader : calls
@enduml
```
