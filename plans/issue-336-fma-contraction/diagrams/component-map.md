<!-- SPDX-License-Identifier: EPL-2.0 -->

# Touched components

```plantuml
@startuml
package "src/common" {
  [fma.ts] as FMA
  [libm-fminmax.ts] as MM
  [shapes, arrows, splines, emit] as COM
  [ellipse-wedge.ts] as EW
}
package "src/render, src/gvc" as R {
  [svg-multicolor.ts] as MC
  [viewport, anchor, gradients] as V
}
package "src/layout" {
  [dot] as DOT
  [neato, fdp, sfdp] as NEA
  [circo, pack, patchwork, twopi] as OTH
}
[src/ortho, src/pathplan, src/vpsc, src/label] as LIB
COM --> FMA
COM --> MM
V --> FMA
MC --> EW : replaces its own copy (T6)
EW --> FMA
DOT --> FMA
NEA --> FMA
NEA --> MM
OTH --> FMA
LIB --> FMA
@enduml
```
