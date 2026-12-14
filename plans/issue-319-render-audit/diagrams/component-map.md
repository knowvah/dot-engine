# Component map: modules touched

```plantuml
@startuml
package "src/gvc" {
  [device.ts] as D
  [device-cluster.ts] as DC
  [anchor.ts] as A
  [edge-labels.ts] as EL
  [init-xdot.ts] as IX
  [context.ts\n(RendererPlugin hook)] as CX
}
package "src/common" {
  [poly-gencode.ts] as PG
  [record.ts] as RC
  [htmltable-emit-rules.ts] as HR
}
package "src/render" {
  [svg*.ts, svg-id.ts] as SV
  [map.ts\n(map, plain, plain-ext)] as MP
  [json.ts] as JS
}
D --> A : T1 resolve node map data
DC --> A : T1 resolve before seed
D --> HR : seed anchorBase
PG --> A : T1 read job.obj
RC --> A : T1 record anchor
SV --> A : T2 obj.id
MP --> EL : T3 renderEdgeLabels
JS --> EL : T3 renderEdgeLabels
EL --> CX : T3 map_label hook
MP --> A : T4 mapTransform rotation
@enduml
```

T5 touches `init-xdot.ts` and adds `@see` comment lines; T6 writes no
source.
