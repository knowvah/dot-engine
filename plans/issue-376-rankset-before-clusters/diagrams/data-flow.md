<!-- SPDX-License-Identifier: EPL-2.0 -->

# Node `b` in `cluster_a`, then in `{rank=same; b; z}`

```plantuml
@startuml
participant dot1Rank
participant collapseSets
participant collapseCluster
participant collapseRankset
participant "class1 / markClusters" as mark

== before: one pass, cluster declared first ==
dot1Rank -> collapseSets
collapseSets -> collapseCluster : cluster_a, keeps b and ranks it
collapseSets -> collapseRankset : b and z, joins cluster_a to the rank set
dot1Rank -> mark : b is in a rank set: warn, delete b (too late)

== after: two passes ==
dot1Rank -> collapseSets
collapseSets -> collapseRankset : pass 1: marks b and z
collapseSets -> collapseCluster : pass 2: nodeInduce drops b, then ranks cluster_a
dot1Rank -> mark : nothing to delete
@enduml
```
