# Data flow

How the first user will read a graph. The worker keeps its own arrays and then lets the
parsed graph go.

```plantuml
@startuml
participant "Data worker" as worker
participant parse
participant readGraph
participant "Graph (private)" as graph

worker -> parse : DOT text
parse --> worker : graph
worker -> readGraph : graph
readGraph -> graph : number the nodes once
readGraph --> worker : reader

loop each node
  worker -> readGraph : next node
  readGraph -> graph : own values, then inherited defaults
  readGraph --> worker : index, name, attributes, position
end
loop each edge
  worker -> readGraph : next edge
  readGraph --> worker : tail and head indices, attributes
end
worker -> worker : drop the graph and the reader
@enduml
```
