<!-- SPDX-License-Identifier: EPL-2.0 -->

# Data flow: from attribute to svg header

```plantuml
@startuml
participant "graphInit" as GI
participant "edgelabelRanks" as ER
participant "dot position" as P
participant "emitSvgTag" as S
GI -> GI : xf = late_double(nodesep)\nnodesep = croundInt(xf * 72)
GI -> GI : xf = sscanf(ranksep)\n(blank: xf unchanged)
GI -> ER : ranksep = croundInt(xf * 72)\n0 .. INT_MAX
ER -> P : with edge labels:\n((ranksep + 1) | 0) / 2\nINT_MAX -> -1073741824
P -> S : job.view (double)
S -> S : width, height: d2u(round), printed with %d\nUINT_MAX -> -1
S -> S : viewBox: croundInt\nclamped to INT_MIN .. INT_MAX
@enduml
```
