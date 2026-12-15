<!-- SPDX-License-Identifier: EPL-2.0 -->

# Data flow: where `ND_id` is assigned and compared

C `lib/fdpgen/layout.c` (16.1.3) on the left of each note; the port on the right.

```plantuml
@startuml
start
:deriveClusterNodes (layout.c:402)
ND_id = id++ / .id = dg.nodes.size;
:deriveRealNodes in agfstnode order (layout.c:428)
skip cluster nodes; ND_id = id++;
:deriveEdges (layout.c:454)
edge from lower ND_id to higher / derive.ts:191 (base), :201 (head);
:derivePorts (layout.c:488-489)
port ND_id = id++, edge m -> port / derive.ts:191 (base), :201 (head);
:findCComp (comp.c:41-109)
marks by ND_id / comp.ts marks by .id;
:expandCluster -> genPorts (layout.c:618)
fan ascending when ND_id(n) < ND_id(other) / ports.ts:112;
stop
note right
  .id equals ND_id while derived names are distinct.
  A repeated name: agnode reuses the node and
  ND_id is reassigned; the port does not (#224).
end note
@enduml
```
