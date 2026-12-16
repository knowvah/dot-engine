# Component map: modules touched

```plantuml
@startuml
title Modules the mission changes (T1-T4)
package "src/parser" {
  [dot.pegjs] as PEG
  [number-scan.ts] as NS
  [scan-token.ts] as ST
  [lex-diagnostics.ts / index.ts] as IDX
}
package "src/common" {
  [html-string.ts] as HS
}
package "src/model" {
  [attr-map.ts (new)] as AM
  [node / edge / graph / lazy-attrs] as MOD
  [cgraph-ops.ts agNameOf] as NAME
}
package "readers" {
  [label init (aghtmlstr sites)] as LBL
  [layout, svg, json, map readers] as RD
  [dot / plain writers] as WR
}
[api/builder.ts] as API
[ADR-0005] as ADR

IDX --> PEG : T1 BOM rule
IDX --> NS : T1 byte, #line
IDX --> ST : T1 file prefix
PEG --> HS : T4 markHtml
MOD --> AM : T2 attrs typed AttrMap
LBL --> AM : T2 getRaw
RD --> AM : T2 get = text
RD --> NAME : T3 text names
WR --> HS : isHtmlValue
API --> HS : T4 U+0001 at getAttr
ADR ..> HS : T4 U+DFFF reserved
@enduml
```
