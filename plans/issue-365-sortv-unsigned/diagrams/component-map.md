<!-- SPDX-License-Identifier: EPL-2.0 -->

# Component map: touched files

```plantuml
@startuml
package "src/common" {
  [scan-unsigned.ts: scanfUnsigned (new)] as S
  [scan-doubles.ts (model, unchanged)] as SD
}
package "src/xdot" { [strtod.ts: isSpace (unchanged)] as X }
package "src/layout/pack" {
  [index.ts: putGraphs] as P
  [array-pack.ts: sortAInfo (unchanged)] as A
  [ccomps.ts (unchanged)] as C
}
package "src/layout/dot" { [pack-components.ts:\npackComponentsClusterAware] as D }
P --> S : sortv
D --> S : sortv
S --> X : white space
SD ..> S : same pattern
P --> A : vals
D --> A : vals
C --> P : components
@enduml
```
