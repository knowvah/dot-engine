# Data flow: `2746` through `Proutespline`

Proposed (after T1/T2). At the base, the port's `reallyRoute` reads
`inps[-1]` at the failing leaf and throws `TypeError`, which surfaces as
`INTERNAL_ERROR` with no document.

```plantuml
@startuml
title 2746 (dot): routesplines_ → Proutespline failure, after #302
participant "routeThroughPolygon\n(routesplines_)" as RTP
participant "routeSpline / run" as RS
participant "reallyRoute (top)" as R0
participant "reallyRoute (2-point leaf)" as RL
participant "postproc map_edge" as PP
RTP -> RS : barriers, pl, evs
RS -> R0 : route, ev0, ev1
R0 -> R0 : splineFits = 0; split at maxi
R0 -> RL : inps[0..maxi]
RL -> RL : splineFits = 0 (first-pass shortcut)
RL -> RL : findMaxDev = -1 (empty loop)
RL --> R0 : false (route.c:142)
R0 --> RS : false
RS --> RTP : [] (partial ops dropped)
RTP -> RTP : agerrorf "in routesplines, Proutespline failed"
RTP --> PP : edge has no spl
PP -> PP : agerrorf "lost 00 1 edge"
@enduml
```

The top-level split shown is planning's reading: the leaf has `ev0 = (0, 0)`,
the edge's tail tangent. T1's instrumented trace confirms or corrects the
recursion depth.
