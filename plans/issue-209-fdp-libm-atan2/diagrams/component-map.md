<!-- SPDX-License-Identifier: EPL-2.0 -->

# Component map

```plantuml
@startuml
package "src/common" {
  [libm-atan2.ts] as A #lightgreen
  [libm-hypot.ts] as H
  [fma.ts] as M
}
package "src/layout/fdp" {
  [ports.ts\ngetEdgeList] as P #lightyellow
  [tlayout-init.ts\nboundaryFromBB] as T #lightyellow
  [normalize.ts] as N
}
package "docs" {
  [known-divergences.md\n+ 23 locale pages] as D #lightyellow
}
P --> A : atan2 (new)
T --> A : atan2 (new)
P --> M : fma (unchanged)
N ..> A : not wired (AD-2)
D ..> A : ledger cites
note bottom of A : new (green); modified (yellow)
@enduml
```
