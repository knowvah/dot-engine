<!-- SPDX-License-Identifier: EPL-2.0 -->

# Component map: touched files

```plantuml
@startuml
package "src/layout/fdp" {
  [derive.ts: comments, portName] as DV
  [ports.ts: comments only] as P
  [derive.branch.test.ts: id tests] as DT
  [fdp-head-parity.test.ts: 2879 tests] as HT
  [comp.ts (unchanged)] as C
}
DT --> DV : calls deriveGraph
DT --> P : calls expandCluster
HT --> DV : renders fdp through
P --> DV : reads derived node ids from
C --> DV : marks derived node ids from
@enduml
```
