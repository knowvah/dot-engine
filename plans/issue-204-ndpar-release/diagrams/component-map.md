# Component map: modules touched and read

```plantuml
@startuml
title issue #204: write-set vs read-set
package "src/layout/dot" {
  [position.ts\ndotPosition] as POS
  [position-aux.ts\nremoveAuxEdges*] as AUX #lightgreen
  [ns.ts / ns-core.ts / ns-range.ts\npar readers + dfsRangeInit] as NS
  [ns-subtree.ts\nfeasibleTree (Map, no par write)] as SUB
  [position-cluster.ts\nmakeLrvn: ln/rn] as CL
}
package "tests (write)" {
  [position-aux.branch.test.ts] as T1 #lightgreen
  [position-aux.release.test.ts (new)] as T2 #lightgreen
}
POS --> AUX : calls at end of position
POS --> NS : rank(g, 2)
NS --> SUB : feasibleTree
CL --> AUX : ln/rn are SLACKNODEs\nremoved by removeSlackNodes
T1 --> AUX : unit
T2 --> POS : dot layout end to end
@enduml
```

Green: written by T1. Everything else is read only.
