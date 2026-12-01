# Component map: modules touched and read

```plantuml
@startuml
title issue #208: touched (bold) and read modules
package "src/layout/neato" {
  [sgd.ts\n**T1: guard removed**] as SGD
  [splines.ts\n**T1: computeBBFromPos**] as SPL
  [index.ts] as NI
}
package "src/layout" {
  [pack/index.ts\n**T1: computeSubgraphBB**] as PACK
  [pack/poly-place.ts\n**T4: fillLine**] as PP
  [sfdp, fdp, twopi, circo] as ENG
}
package "src/common" {
  [libm-fminmax.ts] as FM
  [compute-bb.ts\n**T1: new, shared compute_bb arms**] as CBB
  [arith.ts\n**T4: croundInt, INT_MAX**] as AR
}
package "src/render" {
  [map.ts\n**T2: printG5**] as MAP
}
package "src/util" {
  [printf-round.ts\n**T2: printfGSpecial**] as PR
}
package "docs" {
  [known-divergences.md + 23 locales\n**T3: A6b closed**] as DOC
}
NI --> SGD : mode=sgd layout
NI --> SPL : splineEdgesShifted
NI --> PACK : final bb (pack >= 0)
ENG --> PACK : final bb
ENG --> SPL : splineEdgesShifted
SPL --> CBB : start box, node and spline arms
PACK --> CBB : start box, node, spline and label arms
CBB --> FM : fmin/fmax
CBB --> AR : INT_MAX
PACK --> PP : polyGraphs (pack)
PP --> AR : croundInt (fillLine end points)
MAP --> PR : nan/inf/-0 text
DOC ..> PACK : describes 2556 bb
@enduml
```
