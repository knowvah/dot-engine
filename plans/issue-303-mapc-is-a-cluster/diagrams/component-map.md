# Component map: issue #303

Proposed state after T1/T2. The dashed edge is the import planning rejected
(it closes an ESM cycle).

```plantuml
@startuml
skinparam componentStyle rectangle
package "src/common" {
  [map-bool.ts] as MB
  [clust-map.ts\nmkClustMap, isACluster] as CM
}
package "src/layout/dot" {
  [rank.ts\nre-exports mapbool, isACluster] as RK
}
package "src/layout/fdp" {
  [cluster-edges.ts\nmapc, checkCompound] as CE
  [layout.ts\nmkClusters] as LY
  [init.ts\nfdp_init_node_edge] as IN
}
[gvc/layout-reset.ts] as LR

CM --> MB : imports mapbool
RK --> MB : imports, re-exports
RK --> CM : imports, re-exports
CE --> CM : imports mkClustMap, isACluster
LY --> RK : imports isACluster (unchanged)
IN --> CE : calls processClusterEdges
LR --> CE : imports undoClusterEdges (early load)
CE ..> RK : rejected: cycle (PenType undefined)
@enduml
```
