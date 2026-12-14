# Component map

```plantuml
@startuml
package "src/parser" {
  [builder.ts]
  [graph-attr-syms.ts]
}
package "src/model" {
  [graph.ts]
  [cgraph-ops.ts]
}
package "src/render/dot" {
  [agwrite.ts]
  [attrs.ts]
  [write-back.ts]
  [dict-entry.ts] <<new>>
  [graph-dict.ts] <<new>>
  [obj-record.ts] <<new>>
}
[json.ts]
[json-written-subgraphs.ts] <<new>>
[layout-bb.ts]
[builder.ts] --> [graph-attr-syms.ts]
[graph-attr-syms.ts] --> [graph.ts]
[agwrite.ts] --> [graph-dict.ts]
[agwrite.ts] --> [obj-record.ts]
[graph-dict.ts] --> [dict-entry.ts]
[obj-record.ts] --> [dict-entry.ts]
[graph-dict.ts] --> [write-back.ts]
[obj-record.ts] --> [write-back.ts]
[graph-dict.ts] --> [cgraph-ops.ts] : local symbols, names
[graph-attr-syms.ts] --> [cgraph-ops.ts] : local symbols, names
[write-back.ts] --> [cgraph-ops.ts] : agxsetGraph
[layout-bb.ts] --> [cgraph-ops.ts] : agxsetGraph
[json.ts] --> [json-written-subgraphs.ts] : pairs subgraphs
[json.ts] --> [agwrite.ts] : parses its text again
[json.ts] --> [cgraph-ops.ts] : localGraphAttrs
@enduml
```
