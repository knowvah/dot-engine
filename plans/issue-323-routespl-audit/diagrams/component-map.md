# Modules touched

```plantuml
@startuml
title issue #323: modules and who writes them
package "src/common" {
  [splines-routespl.ts] as R
  [splines-constants.ts] as K
  [agerr.ts] as A
  [splines-path-begin.ts] as B
}
package "src/pathplan" {
  [route.ts] as P
}
package "src/layout/dot" {
  [splines-flat-labeled.ts] as FL
  [splines-flat.ts] as F
  [straight-edges.ts] as S
  [edge-route-poly.ts] as EP
}
package "src/layout/neato" {
  [splines.ts] as NS
}
R --> K : line constants (T1)
R --> A : agerrorf / agwarningf (T1, T3)
B --> R : sets Path.data (read only)
R --> P : routeSpline, [] on failure after #302
FL --> P : simpleSplineRoute NULL (T3)
FL --> R : routeSplines
F --> R : aux graph routing (T4 diagnoses)
S ..> R : straight-edge group, audited (T5)
NS ..> R : makeStraightEdge, audited (T5)
EP ..> R : port-only fitter, reach measured (T5)
@enduml
```
