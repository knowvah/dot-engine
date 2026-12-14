<!-- SPDX-License-Identifier: EPL-2.0 -->

# Component map: touched files

```plantuml
@startuml
package "src/util" { [math.ts: d2u (new)] as M }
package "src/common" {
  [arith.ts: croundInt] as A
  [graph-init.ts: parseSepAttrs] as G
}
package "src/xdot" { [strtod.ts (read only)] as X }
package "src/layout/dot" { [rank.ts: edgelabelRanks] as R }
package "src/render" { [svg-graph.ts: emitSvgTag] as S }
G --> A
G --> X
R ..> G : reads GD_ranksep
S --> A
S --> M
note bottom of A : croundNarrow32 is deleted
@enduml
```
