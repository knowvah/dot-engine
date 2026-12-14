<!-- SPDX-License-Identifier: EPL-2.0 -->

# One set in two roles

`digraph { {rank=min; a; b} {rank=max; b; c} b -> d -> e }`

```plantuml
@startuml
participant dot1Rank
participant collapseRankset
participant minmaxEdges
participant minmaxEdges2
participant "network simplex" as ns

dot1Rank -> collapseRankset : min {a, b}
collapseRankset --> dot1Rank : minset = a
dot1Rank -> collapseRankset : max {b, c}
collapseRankset --> dot1Rank : maxset = leader a
dot1Rank -> minmaxEdges
alt before
  minmaxEdges --> dot1Rank : minset and maxset are both a
  dot1Rank -> minmaxEdges2 : e has no out-edge
  minmaxEdges2 --> dot1Rank : adds e -> a
  dot1Rank -> ns : a -> d -> e -> a
  ns --> dot1Rank : trouble in init_rank, or no end
else after
  minmaxEdges --> dot1Rank : warns, maxset cleared
  dot1Rank -> minmaxEdges2
  minmaxEdges2 --> dot1Rank : adds nothing
  dot1Rank -> ns : a -> d -> e
  ns --> dot1Rank : a, b, c on the first rank
end
@enduml
```
