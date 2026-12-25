<!-- SPDX-License-Identifier: EPL-2.0 -->

# Edge emission

```plantuml
@startuml
title After: renderEdge in device-edge.ts (C: emit_edge)
participant renderEdge
participant "RendererPlugin" as R
participant renderEdgeLabels as L
renderEdge -> R : beginEdge (group, anchor, spline, arrows)
renderEdge -> renderEdge : reportEdgeColors, edgeStyleResets,\nreportEdgeLabelColors
renderEdge -> renderEdge : resetPenAfterArrows
renderEdge -> L : label, xlabel, head, tail
L -> R : mapLabel, beginAnchor, textspan,\nattachmentPolyline, endAnchor
renderEdge -> R : endEdge (close the group, flush)
note over R, L
  Before: each built-in renderer called
  renderEdgeLabels in its own endEdge,
  so an outside renderer got no label.
end note
@enduml
```
