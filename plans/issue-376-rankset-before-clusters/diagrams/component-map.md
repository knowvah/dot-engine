<!-- SPDX-License-Identifier: EPL-2.0 -->

# Touched components

```plantuml
@startuml
component "rank.ts\ndot1Rank, collapseCluster, collapseRankset" as rank
component "rank-collapse.ts (new)\ncollapseSets, collapseSetsPass" as collapse
component "rank-collapse.test.ts (new)\nthe MR's graphs" as test
component "harness/abort\nlayouts that stop early" as abort
component "node-in-box-pad.test.ts\nedge-in-box.test.ts" as pad
rank --> collapse : dot1Rank
collapse --> rank : callees
test --> collapse
pad --> abort : inputs and native refs
@enduml
```
