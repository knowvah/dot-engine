# Components touched

```plantuml
@startuml
component "render() options" as R
component "GvcContext engines" as X
component "neato" as N
component "fdp" as F
component "sfdp" as S
component "shared overlap removal" as O
component "neato edge routing" as E
component "writers (svg, xdot, json, plain, map)" as W
R --> X : nop
R --> W : yInvert
X --> N : nop, nop1, nop2
N --> O
F --> O
S --> O
N --> E
F --> E : splines=compound
N --> W : labelaligned, center, xdotversion
@enduml
```
