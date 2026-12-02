# Component map

```plantuml
@startuml
title Comparators touched by #201
package "test/golden" {
  [compare-numeric.ts] as NUM <<new>>
  [compare.ts (svg)] as SVG
  [compare-xdot.ts] as XD
  [compare-json.ts] as JS
  [compare-map.ts / compare-plain.ts / compare-dot.ts] as OTHER <<follow-up>>
}
package "test/corpus" {
  [survey / xdot-walk / engine-walk] as WALK
}
SVG --> NUM : imports numDelta, extractNumbers
XD --> NUM : imports numDelta, extractNumbers
JS --> NUM : imports numDelta, extractNumbers
JS --> XD : imports canonColor, canonFont
WALK --> SVG : compareSvg
WALK --> XD : compareXdot
OTHER ..> NUM : future fix (AD-4)
@enduml
```
