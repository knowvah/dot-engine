# Data flow: what the writer prints for a graph

```plantuml
@startuml
title agwrite in C
participant "grammar.y\nsetattr" as G
participant "symbols\nand records" as S
participant "attach_attrs\nxdot_end_*" as L
participant "write.c" as W
G -> S : symbol, pins, print
L -> S : agxset bb, lp, _draw_
W -> S : local symbol? inherited symbol? print?
S --> W : values
W -> W : write_dict / irrelevant_subgraph
@enduml
```

```plantuml
@startuml
title The port after this mission
participant "builder.ts\ngraph-attr-syms.ts" as B
participant "Graph\n(attrs, provenance sets)" as M
participant "write-back.ts\nstored values (pure)" as V
participant "graph-dict.ts\nobj-record.ts" as D
participant "agwrite.ts" as W
B -> M : attrs, seeded, pinned, print sets
W -> D : entries for this graph or object
D -> M : record value, local symbol
D -> V : values the layout stores
D --> W : DictEntry[]
W -> W : sort by name bytes, agstrcanon
W -> V : after the text is written
V -> M : set the same values
@enduml
```
