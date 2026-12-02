# Component map: issue #301

```plantuml
@startuml
title Components the mission touches (bold: written)
package "src/layout/dot" {
  [routeChainSegmented] as RCS
  [finishChain / closeDeadEnd / closeSmodeSeg] as CL
  [**endSeg**\nedge-route-chain.ts] as ES
  [beginSeg] as BS
  [chainEnds\n(hackflag views)] as CE
}
package "src/common" {
  [beginPath\nsplines-path-begin.ts] as BP
  [endPath\nsplines-path-end.ts] as EP
  [setStartTheta / setEndTheta] as ST
  [**concSlope**\nsplines-path-shared.ts] as CS
}
RCS --> CE : begin/end edges
RCS --> BS : first segment
RCS --> CL : segment closes
CL --> ES : portEdge, chainEdge
BS --> BP : merge = splineMerge(portEdge.tail)
ES --> EP : merge = splineMerge(chainEdge.head)\n(was portEdge.head)
BP --> ST : merge
EP --> ST : merge
ST --> CS : merge true
@enduml
```
