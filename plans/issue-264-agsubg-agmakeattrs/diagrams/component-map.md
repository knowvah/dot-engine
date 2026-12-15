<!-- SPDX-License-Identifier: EPL-2.0 -->

# Component map: touched files

```plantuml
@startuml
package "src/model" {
  [cgraph-ops.ts\nagsubg, agmakeattrs (moved)] as CO
}
package "src/parser" {
  [graph-attr-syms.ts\nbody wrapper] as GS
  [builder.ts\nprocessSubgraphStmt] as PB
}
package "src/api" {
  [builder.ts\naddSubgraph, setAttr] as AB
}
package "src/layout/dot" {
  [pack-components.ts\nprojectOne] as PC
  [mincross-build.ts\n_new_rank (unchanged)] as MB
  [splines-flat.ts\nxxx (unchanged)] as SF
}
PB --> GS : opens subgraph via
GS --> CO : imports moved core
AB --> CO : agsubg, agxsetGraph
PC --> CO : agsubg
MB --> CO : agsubg
SF --> CO : agsubg
@enduml
```
