# Component map

```plantuml
@startuml
package "src/parser" {
  [dot.pegjs]
  [builder.ts]
  [edge-index.ts] <<new>>
  [graph-attr-syms.ts]
}
package "src/model" {
  [id-map.ts] <<new>>
  [graph.ts]
  [cgraph-ops.ts]
}
[clust-map.ts]
[subst.ts]
[message sites]
[obj-record.ts]
[api/builder.ts]
[dot.pegjs] --> [builder.ts] : AST (node lists)
[builder.ts] --> [edge-index.ts] : agedge
[builder.ts] --> [graph-attr-syms.ts] : bindattrs
[builder.ts] --> [id-map.ts] : names
[edge-index.ts] --> [id-map.ts] : keys
[graph.ts] --> [id-map.ts] : root owns one
[api/builder.ts] --> [cgraph-ops.ts] : agnode, agsubg
[cgraph-ops.ts] --> [id-map.ts] : records % names
[clust-map.ts] --> [cgraph-ops.ts] : static name?
[subst.ts] --> [cgraph-ops.ts] : agnameof
[message sites] --> [cgraph-ops.ts] : agnameof
[obj-record.ts] --> [graph.ts] : Edge.name
@enduml
```
