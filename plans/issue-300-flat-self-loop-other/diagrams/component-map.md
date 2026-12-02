# Component map

```plantuml
@startuml
title issue #300: touched components
component "dotPosition\n(position.ts)" as POS
component "flatEdges\n(flat.ts)" as FE
component "needsAbomination\n(flat.ts)" as NA
component "rankHasNonAdjacentLabel\nhasNonAdjacentLabel\n(flat.ts) <<changed>>" as RH #LightYellow
component "abomination\n(flat.ts)" as AB
component "setYcoords\n(position-ycoords.ts)" as SY
POS --> FE : if flatEdges(g)\nre-run setYcoords
FE --> NA : rank-0 gate
NA --> RH : scan flat_in, other
NA --> AB : true -> add empty rank,\nabomShift += 1
POS --> SY : exact_ranksep pass\nreads each rank's leader
@enduml
```
