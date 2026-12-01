# Data flow: getDrawOps

```plantuml
@startuml
left to right direction
rectangle "Graph g\n(parse / builder)" as g
rectangle "layoutAndRenderXdot\nctx.layout + render 'xdot'" as lr
rectangle "xdot text" as tx
rectangle "parse()\nre-parse; subgraphs inherit\nroot draw attrs (seededAttrs)" as rp
rectangle "collectGraphOps" as cg #lightyellow
rectangle "root attrs" as ra
rectangle "subgraphs depth-first,\ndeclared keys only (AD-1, AD-2)" as sg #lightgreen
rectangle "nodes, then edges" as ne
rectangle "parseXDot per key" as px
rectangle "XdotOp[]" as out
g --> lr : graph
lr --> tx : string
tx --> rp : string
rp --> cg : xdot Graph
cg --> ra : 1st
cg --> sg : 2nd (new)
cg --> ne : 3rd
ra --> px : _draw_.._tldraw_
sg --> px : own keys
ne --> px : _draw_.._tldraw_
px --> out : ops, in paint order
@enduml
```

Yellow: modified. Green: new.
