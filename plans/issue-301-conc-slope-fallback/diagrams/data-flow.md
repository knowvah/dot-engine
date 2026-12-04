# Data flow: `2764_1`'s hackflag last segment, before and after

```plantuml
@startuml
title 2764_1 (concentrate=true): edge into Ho0er0est via a merge vnode
participant finishChain
participant endSeg
participant endPath
participant setEndTheta
participant concSlope
finishChain -> endSeg : portEdge = hackflag view (head Ho0er0est)\nchainEdge = segs[ei] (head = merge vnode)
alt base (port's own test)
  endSeg -> endPath : merge = splineMerge(Ho0er0est) = false
  endPath -> setEndTheta : merge false
  setEndTheta --> endPath : end unconstrained\n(native: constrained)
else head (C dotsplines.c:1851-1852, 16.1.2 splines.c:312-318)
  endSeg -> endPath : merge = splineMerge(merge vnode) = true
  endPath -> setEndTheta : merge true
  setEndTheta -> concSlope : Ho0er0est (in 2, out 0)
  concSlope --> setEndTheta : m_out = atan2(-y, -x)\n-> -2.2915247133493564
  setEndTheta --> endPath : theta = slope + PI, constrained (= native)
end
@enduml
```
