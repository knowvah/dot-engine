# Component map: modules touched

```plantuml
@startuml
title Issue #318: modules touched (current, after the mission)
package "test tooling" {
  [failure-sites/scan.ts] as SCAN
  [failure-sites.json] as REG
  [failure-sites.test.ts\nagerr-literals.test.ts] as FIT
}
package "src/common" {
  [agerr.ts] as AGERR
  [compass-port.ts\nrecord-port.ts\nrecord.ts\nnodeinit.ts] as SHAPES
  [xlabels-place.ts] as XL
}
package "src/layout/dot" {
  [compound*.ts] as COMP
  [cluster.ts] as CL
  [ns.ts] as NS
  [mincross*.ts] as MC
}
package "src/layout/neato" {
  [splines.ts\nmultispline.ts] as NSPL
  [init-dim.ts] as UPOS
  [poly.ts] as POLY
}
package "src/layout/fdp" {
  [cluster-edges.ts\nderive.ts] as FDP
}
[src/ortho/index.ts] as ORTHO

SCAN --> REG : writes rows
FIT --> REG : checks verdicts
FIT --> AGERR : checks call literals
SHAPES --> AGERR : T3
COMP --> AGERR : T2
CL --> AGERR : T3
XL --> AGERR : T4
NSPL --> AGERR : T4
FDP --> AGERR : T5
UPOS --> AGERR : T5
NS --> AGERR : T6 (AGPREV list)
MC --> AGERR : T6
ORTHO --> AGERR : T1 (newline)
POLY --> AGERR : T1 (newline)
@enduml
```
