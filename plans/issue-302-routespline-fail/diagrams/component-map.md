# Component map: issue #302

```plantuml
@startuml
title Components the mission touches (bold: written)
package "src/pathplan" {
  [**routeSpline / RouteHelper.run**\nroute.ts] as RS
  [**reallyRoute**] as RR
  [findMaxDev] as FM
  [splineFits] as SF
}
package "src/common" {
  [routeThroughPolygon\nsplines-routespl.ts\n(routesplines_)] as RTP
}
package "src/layout/dot" {
  [simpleSplineRoute\nsplines-flat-labeled.ts] as SSR
  [computeSpline / routeBezier\n(port's own fitter)] as PF
}
package "src/layout/neato" {
  [**installSpline**\nsplines.ts (makeSpline)] as MS
  [routeMember\nmultispline.ts (genroute)] as GR
}
RS --> RR : inps, ev0, ev1
RR --> SF : fit?
RR --> FM : maxi (-1 → return false)
RTP --> RS : [] → "Proutespline failed"
SSR --> RS : [] → null
MS --> RS : [] → "makeSpline: failed…" (new)
GR --> RS : [] → warning
PF --> RS : [] → linear fallback (unchanged)
@enduml
```
