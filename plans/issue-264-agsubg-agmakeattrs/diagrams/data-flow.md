<!-- SPDX-License-Identifier: EPL-2.0 -->

# Data flow: who copies a parent's graph attributes (proposed)

```plantuml
@startuml
participant "parser\nprocessSubgraphStmt" as P
participant "builder API\naddSubgraph / setAttr" as A
participant "layout\n_new_rank, xxx, projectOne" as L
participant "agsubg\n(cgraph-ops)" as S
participant "effectiveGraphDefaults +\nseedGraphAttrs (moved)" as M
participant "agxsetGraph" as X
P -> M : snapshot before body,\nseed after body (order kept)
A -> S : create subgraph
L -> S : create subgraph
S -> M : agmakeattrs(parent, subg)\non create only
M --> S : attrs + seededAttrs
A -> X : set a graph attribute\n(local symbol, un-seed)
L -> L : projectOne: copy original attrs,\nclear seededAttrs (agcopyattr)
@enduml
```
