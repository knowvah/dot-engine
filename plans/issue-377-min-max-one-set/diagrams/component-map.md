<!-- SPDX-License-Identifier: EPL-2.0 -->

# Touched components

```plantuml
@startuml
component "rank.ts\ndot1Rank, collapseRankset" as rank #LightYellow
component "rank-minmax.ts (new)\nminmaxEdges, minmaxEdges2" as minmax #LightGreen
component "rank-kinds.ts (new)\nSOURCERANK, SINKRANK" as kinds #LightGreen
component "rank-collapse.ts\ncollapseSets" as collapse
component "decomp.ts\nufUnion, ufFind" as uf
component "ns.ts\nnetwork simplex" as ns
component "common/agerr.ts\nagwarningf" as agerr

rank --> collapse
collapse --> rank : collapseRankset
rank --> minmax
minmax --> kinds
rank --> kinds
rank --> uf
minmax --> uf
minmax --> agerr : the warning
rank --> ns
@enduml
```
