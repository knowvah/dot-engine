<!-- SPDX-License-Identifier: EPL-2.0 -->

# Component map: touched files

```plantuml
@startuml
package "src/layout/dot" {
  [fastgr.ts: basicMerge, mergeOneway] as F
  [classify.ts, cluster.ts, cluster-path.ts,\nconc.ts, mincross-flat.ts (unchanged)] as C
}
package "src/util" { [overflow.ts: saddSaturate (unchanged)] as O }
package "src/common" { [agerr.ts: agwarningf (unchanged)] as A }
package "test/corpus" { [failure-sites.json: one row] as R }
C --> F
F --> O
F --> A
R ..> F : names mergeOneway
@enduml
```
