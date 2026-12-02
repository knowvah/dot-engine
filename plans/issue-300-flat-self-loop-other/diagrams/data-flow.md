# Data flow: `2870_3` before and after

```plantuml
@startuml
title 2870_3 (cluster, labeled rank-0 loop a->a, ranksep "1.0 equally")
participant dotPosition
participant flatEdges
participant needsAbomination
participant setYcoords
dotPosition -> flatEdges
flatEdges -> needsAbomination : gate open (n_cluster > 0)
alt base (16.1.1 scan)
  needsAbomination --> flatEdges : true (loop in ND_other)
  flatEdges -> flatEdges : abomination: empty rank
  flatEdges --> dotPosition : reset (flat label b->d)
  dotPosition -> setYcoords : re-run
  setYcoords -> setYcoords : leader of empty rank\nundefined -> TypeError :142
else head (16.1.2, 33bead027)
  needsAbomination --> flatEdges : false (loop skipped)
  flatEdges --> dotPosition : reset (flat label b->d)
  dotPosition -> setYcoords : re-run, every rank has a leader
end
@enduml
```
