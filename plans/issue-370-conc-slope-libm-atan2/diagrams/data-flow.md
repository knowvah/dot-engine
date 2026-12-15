<!-- SPDX-License-Identifier: EPL-2.0 -->

# Data flow: where the merge slope goes

```plantuml
@startuml
participant "edge-route-chain\n(endSeg / closeSmodeSeg)" as R
participant "splines-path-begin/end\n(setStartTheta / setEndTheta)" as P
participant "concSlope\n(splines.c:conc_slope)" as C
participant "libmAtan2\n(correctly rounded)" as L
R -> P : beginpath / endpath, merge = true
P -> C : concSlope(tail or head)
C -> L : atan2(y1, x1) or fallback atan2(y, x)
L --> C : mIn
C -> L : atan2(y2, x2) or fallback atan2(-y, -x)
L --> C : mOut
C --> P : (mIn + mOut) / 2
P -> P : start.theta = slope\nend.theta = slope + PI
P --> R : path ends constrained
@enduml
```
