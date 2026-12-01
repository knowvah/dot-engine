# Data flow: aux-edge lifetime in dot position

Where the x pass creates the aux graph, which references survive
`removeAuxEdges` on the base, and where T1 drops them.

```plantuml
@startuml
title dotPosition: aux edges and slack nodes (base vs head)
start
:createAuxEdges(g)\nmakeSlackNode / makeAuxEdge\n(slack nodes prepended to nlist,\ncluster ln/rn made by makeLrvn);
:rank(g, 2, nsiter2)\nfeasibleTree -> initCutvalues -> dfsRangeInit\nwrites info.par for every nlist node;
:setXcoords / setAspect / placeGraphLabel;
partition removeAuxEdges {
  :removeAuxEdgesNode(n) for each nlist node\nclears out/in, restores save_out/save_in;
  note right
    base: info.par still -> x-pass tree edge
    head (AD-1): info.par = undefined
  end note
  :removeSlackNodes(g)\nunlinks SLACKNODEs from nlist;
  note right
    base: removed node keeps its own next/prev;
    Graph.info.ln/rn hold 2 per cluster
    head (AD-2): next = prev = undefined
  end note
}
:dotSplines -> render\n(graph alive; base retains ~1.9 KiB/node);
stop
@enduml
```
